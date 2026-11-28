<?php

namespace App\Features\Payments\Http\Controllers\Api;

use App\Features\Listings\Enums\ListingStatus;
use App\Features\Listings\Models\Listing;
use App\Features\Payments\Models\ListingPurchase;
use App\Features\Payments\Models\PaymentGatewaySetting;
use App\Http\Controllers\Controller;
use App\Support\ApiResponse;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class RazorpayPaymentController extends Controller
{
    public function createOrder(Request $request, string $slug): JsonResponse
    {
        $data = $request->validate([
            'percentage' => ['required', 'string', Rule::in(['10', '25', '50', '75', '100', 'remaining'])],
        ]);
        $buyer = $request->user();
        $listing = Listing::query()
            ->visibleTo($buyer)
            ->where('slug', $slug)
            ->firstOrFail();

        abort_if($listing->seller_id === $buyer->id, 403, 'You cannot buy your own listing.');

        if ($listing->asking_price_minor === null || $listing->asking_price_minor < 1 || $listing->currency !== 'INR') {
            return ApiResponse::error('This listing does not have a supported payment amount.', 422);
        }

        $settings = PaymentGatewaySetting::query()->firstWhere('gateway', 'razorpay');
        if (! $settings?->is_active || blank($settings->key_id) || blank($settings->key_secret)) {
            return ApiResponse::error('Online payments are not configured. Please contact support.', 503);
        }

        $checkout = DB::transaction(function () use ($buyer, $listing, $data) {
            $lockedListing = Listing::query()->lockForUpdate()->findOrFail($listing->id);
            if (! in_array($lockedListing->status, [ListingStatus::Published, ListingStatus::UnderOffer], true)) {
                return ['state' => 'unavailable'];
            }

            $paidPurchases = ListingPurchase::query()
                ->where('listing_id', $lockedListing->id)
                ->where('status', 'paid')
                ->lockForUpdate()
                ->get(['buyer_id', 'amount_minor']);

            if ($paidPurchases->contains(fn (ListingPurchase $purchase): bool => $purchase->buyer_id !== $buyer->id)) {
                return ['state' => 'reserved'];
            }

            $paidAmount = (int) $paidPurchases->sum('amount_minor');
            $totalAmount = (int) $lockedListing->asking_price_minor;

            if ($paidAmount >= $totalAmount) {
                return ['state' => 'paid'];
            }

            if ($lockedListing->status === ListingStatus::UnderOffer && $paidAmount === 0) {
                return ['state' => 'unavailable'];
            }

            $remainingAmount = $totalAmount - $paidAmount;
            $amount = $data['percentage'] === 'remaining'
                ? $remainingAmount
                : (int) round($totalAmount * ((int) $data['percentage']) / 100);

            if ($amount < 1 || $amount > $remainingAmount) {
                return ['state' => 'amount_exceeds_balance'];
            }

            ListingPurchase::query()
                ->where('listing_id', $lockedListing->id)
                ->where('status', 'pending')
                ->where('expires_at', '<=', now())
                ->update(['status' => 'expired']);

            $activePurchase = ListingPurchase::query()
                ->where('listing_id', $lockedListing->id)
                ->where('status', 'pending')
                ->where('expires_at', '>', now())
                ->lockForUpdate()
                ->first();

            if ($activePurchase !== null) {
                if ($activePurchase->buyer_id === $buyer->id && $activePurchase->amount_minor !== $amount) {
                    return ['state' => 'pending_amount'];
                }

                return [
                    'state' => $activePurchase->buyer_id === $buyer->id ? 'resume' : 'busy',
                    'purchase' => $activePurchase,
                ];
            }

            return [
                'state' => 'created',
                'purchase' => ListingPurchase::query()->create([
                    'buyer_id' => $buyer->id,
                    'listing_id' => $lockedListing->id,
                    'amount_minor' => $amount,
                    'total_amount_minor' => $totalAmount,
                    'percentage' => round($amount * 100 / $totalAmount, 2),
                    'currency' => $lockedListing->currency,
                    'status' => 'pending',
                    'expires_at' => now()->addMinutes(15),
                ]),
            ];
        });

        if ($checkout['state'] === 'unavailable') {
            return ApiResponse::error('This listing is no longer available.', 409);
        }

        if ($checkout['state'] === 'reserved') {
            return ApiResponse::error('This business is reserved for another buyer.', 409);
        }

        if ($checkout['state'] === 'paid') {
            return ApiResponse::error('This listing has already been purchased.', 409);
        }

        if ($checkout['state'] === 'amount_exceeds_balance') {
            return ApiResponse::error('The selected installment is greater than the remaining balance.', 422);
        }

        if ($checkout['state'] === 'pending_amount') {
            return ApiResponse::error('Finish or wait for the current payment attempt before changing the installment.', 409);
        }

        if ($checkout['state'] === 'busy') {
            return ApiResponse::error('Another buyer is currently checking out this listing. Please try again shortly.', 409);
        }

        /** @var ListingPurchase $purchase */
        $purchase = $checkout['purchase'];

        if ($checkout['state'] === 'resume' && $purchase->razorpay_order_id !== null) {
            return ApiResponse::success([
                ...$this->orderPayload($purchase, $settings),
            ], 'Existing payment order retrieved.');
        }

        if ($checkout['state'] === 'resume') {
            return ApiResponse::error('Payment order is still being prepared. Please retry shortly.', 409);
        }

        try {
            $response = Http::withBasicAuth($settings->key_id, $settings->key_secret)
                ->acceptJson()
                ->timeout(15)
                ->post('https://api.razorpay.com/v1/orders', [
                    'amount' => $purchase->amount_minor,
                    'currency' => $purchase->currency,
                    'expire_by' => $purchase->expires_at->timestamp,
                ]);
        } catch (ConnectionException) {
            $purchase->update(['status' => 'failed']);
            Log::warning('Razorpay order creation could not reach the provider.', [
                'purchase_id' => $purchase->id,
            ]);

            return ApiResponse::error('Payment provider is temporarily unavailable.', 503);
        }

        $orderId = $response->json('id');
        if (
            ! $response->successful()
            || ! is_string($orderId)
            || (int) $response->json('amount') !== $purchase->amount_minor
            || $response->json('currency') !== $purchase->currency
        ) {
            $purchase->update(['status' => 'failed']);
            Log::warning('Razorpay order creation was rejected.', [
                'purchase_id' => $purchase->id,
                'http_status' => $response->status(),
            ]);

            return ApiResponse::error('Could not start payment. Please try again later.', 502);
        }

        $purchase->update(['razorpay_order_id' => $orderId]);

        return ApiResponse::success([
            ...$this->orderPayload($purchase, $settings),
        ], 'Payment order created.', 201);
    }

    public function paymentSummary(Request $request, string $slug): JsonResponse
    {
        $buyer = $request->user();
        $listing = Listing::query()
            ->visibleTo($buyer)
            ->where('slug', $slug)
            ->firstOrFail();
        $totalAmount = (int) $listing->asking_price_minor;
        $paidAmount = (int) ListingPurchase::query()
            ->where('listing_id', $listing->id)
            ->where('buyer_id', $buyer->id)
            ->where('status', 'paid')
            ->sum('amount_minor');
        $pendingPayment = ListingPurchase::query()
            ->where('listing_id', $listing->id)
            ->where('buyer_id', $buyer->id)
            ->where('status', 'pending')
            ->where('expires_at', '>', now())
            ->latest('created_at')
            ->first();
        $activeCheckout = ListingPurchase::query()
            ->where('listing_id', $listing->id)
            ->where('status', 'pending')
            ->where('expires_at', '>', now())
            ->first();

        return ApiResponse::success([
            'total_amount_minor' => $totalAmount,
            'paid_amount_minor' => $paidAmount,
            'remaining_amount_minor' => max(0, $totalAmount - $paidAmount),
            'currency' => $listing->currency,
            'status' => $totalAmount < 1 || $listing->currency !== 'INR'
                ? 'unavailable'
                : ($paidAmount >= $totalAmount
                    ? 'paid'
                    : ($paidAmount > 0 ? 'partial' : 'unpaid')),
            'pending_payment' => $pendingPayment === null ? null : [
                'amount_minor' => $pendingPayment->amount_minor,
                'percentage' => (float) $pendingPayment->percentage,
                'expires_at' => $pendingPayment->expires_at,
            ],
            'checkout_busy' => $activeCheckout !== null && $activeCheckout->buyer_id !== $buyer->id,
        ], 'Payment summary retrieved.');
    }

    public function verifyPayment(Request $request): JsonResponse
    {
        $data = $request->validate([
            'razorpay_order_id' => ['required', 'string', 'max:100'],
            'razorpay_payment_id' => ['required', 'string', 'max:100'],
            'razorpay_signature' => ['required', 'string', 'regex:/\A[a-fA-F0-9]{64}\z/'],
        ]);

        $purchase = ListingPurchase::query()
            ->where('buyer_id', $request->user()->id)
            ->where('razorpay_order_id', $data['razorpay_order_id'])
            ->firstOrFail();

        if ($purchase->status === 'paid') {
            if ($purchase->razorpay_payment_id !== $data['razorpay_payment_id']) {
                return ApiResponse::error('This order has already been paid with another payment.', 409);
            }

            return ApiResponse::success([
                ...$this->verificationPayload($purchase),
            ], 'Payment is already verified.');
        }

        if ($purchase->status !== 'pending') {
            return ApiResponse::error('This payment order is no longer active.', 409);
        }

        $settings = PaymentGatewaySetting::query()->firstWhere('gateway', 'razorpay');
        if (blank($settings?->key_id) || blank($settings?->key_secret)) {
            return ApiResponse::error('Payment verification is unavailable. Please contact support.', 503);
        }

        $expectedSignature = hash_hmac(
            'sha256',
            $data['razorpay_order_id'].'|'.$data['razorpay_payment_id'],
            $settings->key_secret,
        );

        if (! hash_equals($expectedSignature, $data['razorpay_signature'])) {
            throw ValidationException::withMessages([
                'razorpay_signature' => ['The payment signature could not be verified.'],
            ]);
        }

        try {
            $response = Http::withBasicAuth($settings->key_id, $settings->key_secret)
                ->acceptJson()
                ->timeout(15)
                ->get('https://api.razorpay.com/v1/payments/'.rawurlencode($data['razorpay_payment_id']));
        } catch (ConnectionException) {
            return ApiResponse::error('Payment verification is temporarily unavailable.', 503);
        }

        $payment = $response->json();
        if (
            ! $response->successful()
            || ! is_array($payment)
            || ($payment['id'] ?? null) !== $data['razorpay_payment_id']
            || ($payment['order_id'] ?? null) !== $purchase->razorpay_order_id
            || (int) ($payment['amount'] ?? 0) !== $purchase->amount_minor
            || ($payment['currency'] ?? null) !== $purchase->currency
        ) {
            Log::warning('Razorpay payment details did not match the purchase.', [
                'purchase_id' => $purchase->id,
                'http_status' => $response->status(),
            ]);

            return ApiResponse::error('Payment details could not be verified.', 422);
        }

        if (($payment['status'] ?? null) === 'authorized') {
            try {
                $captureResponse = Http::withBasicAuth($settings->key_id, $settings->key_secret)
                    ->acceptJson()
                    ->timeout(15)
                    ->post(
                        'https://api.razorpay.com/v1/payments/'.rawurlencode($data['razorpay_payment_id']).'/capture',
                        [
                            'amount' => $purchase->amount_minor,
                            'currency' => $purchase->currency,
                        ],
                    );
            } catch (ConnectionException) {
                return ApiResponse::error('Payment was authorized but could not be captured. Please contact support.', 503);
            }

            $payment = $captureResponse->json();
            if (
                ! $captureResponse->successful()
                || ! is_array($payment)
                || ($payment['id'] ?? null) !== $data['razorpay_payment_id']
                || ($payment['order_id'] ?? null) !== $purchase->razorpay_order_id
                || (int) ($payment['amount'] ?? 0) !== $purchase->amount_minor
                || ($payment['currency'] ?? null) !== $purchase->currency
            ) {
                Log::warning('Razorpay payment capture did not match the purchase.', [
                    'purchase_id' => $purchase->id,
                    'http_status' => $captureResponse->status(),
                ]);

                return ApiResponse::error('Payment was authorized but could not be captured. Please contact support.', 502);
            }
        }

        if (($payment['status'] ?? null) !== 'captured') {
            return ApiResponse::error('Payment is not captured yet. Please contact support if you were charged.', 409);
        }

        $purchase = DB::transaction(function () use ($purchase, $data) {
            $lockedListing = Listing::query()
                ->lockForUpdate()
                ->findOrFail($purchase->listing_id);

            $lockedPurchase = ListingPurchase::query()
                ->lockForUpdate()
                ->findOrFail($purchase->id);

            if ($lockedPurchase->status === 'paid') {
                return $lockedPurchase;
            }

            if ($lockedPurchase->status !== 'pending') {
                throw ValidationException::withMessages([
                    'razorpay_order_id' => ['This payment order is no longer active.'],
                ]);
            }

            if (ListingPurchase::query()
                ->where('listing_id', $lockedListing->id)
                ->where('status', 'paid')
                ->where('buyer_id', '!=', $lockedPurchase->buyer_id)
                ->exists()) {
                throw ValidationException::withMessages([
                    'razorpay_order_id' => ['This listing is reserved for another buyer.'],
                ]);
            }

            $paidAmount = (int) ListingPurchase::query()
                ->where('listing_id', $lockedListing->id)
                ->where('buyer_id', $lockedPurchase->buyer_id)
                ->where('status', 'paid')
                ->sum('amount_minor');

            if ($paidAmount + $lockedPurchase->amount_minor > $lockedPurchase->total_amount_minor) {
                throw ValidationException::withMessages([
                    'razorpay_order_id' => ['This payment would exceed the remaining balance.'],
                ]);
            }

            $lockedPurchase->update([
                'razorpay_payment_id' => $data['razorpay_payment_id'],
                'status' => 'paid',
                'verified_at' => now(),
            ]);

            if ($lockedListing->status === ListingStatus::Published) {
                $lockedListing->update(['status' => ListingStatus::UnderOffer]);
            }

            return $lockedPurchase->refresh();
        });

        return ApiResponse::success([
            ...$this->verificationPayload($purchase),
        ], 'Payment verified successfully.');
    }

    private function orderPayload(ListingPurchase $purchase, PaymentGatewaySetting $settings): array
    {
        $paidAmount = (int) ListingPurchase::query()
            ->where('listing_id', $purchase->listing_id)
            ->where('buyer_id', $purchase->buyer_id)
            ->where('status', 'paid')
            ->sum('amount_minor');

        return [
            'purchase_id' => $purchase->id,
            'key_id' => $settings->key_id,
            'order_id' => $purchase->razorpay_order_id,
            'amount' => $purchase->amount_minor,
            'percentage' => (float) $purchase->percentage,
            'total_amount_minor' => $purchase->total_amount_minor,
            'paid_amount_minor' => $paidAmount,
            'remaining_amount_minor' => max(0, $purchase->total_amount_minor - $paidAmount),
            'currency' => $purchase->currency,
            'environment' => $settings->environment,
        ];
    }

    private function verificationPayload(ListingPurchase $purchase): array
    {
        $paidAmount = (int) ListingPurchase::query()
            ->where('listing_id', $purchase->listing_id)
            ->where('buyer_id', $purchase->buyer_id)
            ->where('status', 'paid')
            ->sum('amount_minor');

        return [
            'purchase_id' => $purchase->id,
            'status' => $purchase->status,
            'purchase_status' => $paidAmount >= $purchase->total_amount_minor ? 'paid' : 'partial',
            'installment_percentage' => (float) $purchase->percentage,
            'installment_amount_minor' => $purchase->amount_minor,
            'total_amount_minor' => $purchase->total_amount_minor,
            'paid_amount_minor' => $paidAmount,
            'remaining_amount_minor' => max(0, $purchase->total_amount_minor - $paidAmount),
        ];
    }
}
