<?php

namespace Tests\Feature;

use App\Features\Auth\Models\User;
use App\Features\Companies\Models\Company;
use App\Features\Directory\Models\Category;
use App\Features\Directory\Models\Industry;
use App\Features\Listings\Enums\ListingStatus;
use App\Features\Listings\Models\Listing;
use App\Features\Payments\Models\PaymentGatewaySetting;
use Database\Seeders\CatalogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class RazorpayPaymentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(CatalogSeeder::class);
    }

    public function test_buyer_can_create_an_order_and_verify_a_captured_payment(): void
    {
        [, $buyer, $listing] = $this->publishedListing();
        $otherBuyer = User::factory()->create();
        PaymentGatewaySetting::query()->create([
            'gateway' => 'razorpay',
            'key_id' => 'rzp_test_public',
            'key_secret' => 'test_secret',
            'environment' => 'test',
            'is_active' => true,
        ]);
        Http::fake([
            'api.razorpay.com/v1/orders' => Http::response([
                'id' => 'order_test_123',
                'amount' => $listing->asking_price_minor,
                'currency' => 'INR',
            ], 201),
            'api.razorpay.com/v1/payments/pay_test_123' => Http::response([
                'id' => 'pay_test_123',
                'order_id' => 'order_test_123',
                'amount' => $listing->asking_price_minor,
                'currency' => 'INR',
                'status' => 'captured',
            ]),
        ]);

        $order = $this->withToken($buyer->createToken('api')->plainTextToken)
            ->postJson('/api/v1/buyer/listings/'.$listing->slug.'/razorpay-order', ['percentage' => '100'])
            ->assertCreated()
            ->assertJsonPath('data.amount', $listing->asking_price_minor)
            ->assertJsonPath('data.currency', 'INR')
            ->assertJsonPath('data.key_id', 'rzp_test_public')
            ->assertJsonMissingPath('data.key_secret')
            ->json('data');

        $this->assertDatabaseHas('listing_purchases', [
            'buyer_id' => $buyer->id,
            'listing_id' => $listing->id,
            'razorpay_order_id' => 'order_test_123',
            'status' => 'pending',
        ]);

        $this->withToken($otherBuyer->createToken('api')->plainTextToken)
            ->postJson('/api/v1/buyer/listings/'.$listing->slug.'/razorpay-order', ['percentage' => '100'])
            ->assertStatus(409);

        $signature = hash_hmac(
            'sha256',
            'order_test_123|pay_test_123',
            'test_secret',
        );

        $this->withToken($buyer->createToken('api')->plainTextToken)
            ->postJson('/api/v1/buyer/razorpay/verify', [
                'razorpay_order_id' => $order['order_id'],
                'razorpay_payment_id' => 'pay_test_123',
                'razorpay_signature' => $signature,
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'paid');

        $this->assertDatabaseHas('listing_purchases', [
            'razorpay_order_id' => 'order_test_123',
            'razorpay_payment_id' => 'pay_test_123',
            'status' => 'paid',
        ]);
        $this->assertSame(
            ListingStatus::UnderOffer,
            $listing->fresh()->status,
        );
        $this->getJson('/api/v1/listings')
            ->assertOk()
            ->assertJsonPath('meta.total', 1);

        Http::assertSent(fn ($request) => $request->url() === 'https://api.razorpay.com/v1/orders'
            && $request->data()['amount'] === $listing->asking_price_minor
            && $request->hasHeader('Authorization'));

        Http::assertSent(fn ($request) => $request->url() === 'https://api.razorpay.com/v1/payments/pay_test_123');

        $this->assertNotSame('test_secret', DB::table('payment_gateway_settings')->value('key_secret'));
    }

    public function test_order_creation_is_disabled_until_an_admin_configures_razorpay(): void
    {
        [, $buyer, $listing] = $this->publishedListing();
        Http::fake();

        $this->withToken($buyer->createToken('api')->plainTextToken)
            ->postJson('/api/v1/buyer/listings/'.$listing->slug.'/razorpay-order', ['percentage' => '100'])
            ->assertStatus(503)
            ->assertJsonPath('success', false);

        $this->assertDatabaseCount('listing_purchases', 0);
        Http::assertNothingSent();
    }

    public function test_a_seller_cannot_buy_their_own_listing(): void
    {
        [$seller, , $listing] = $this->publishedListing();
        PaymentGatewaySetting::query()->create([
            'gateway' => 'razorpay',
            'key_id' => 'rzp_test_public',
            'key_secret' => 'test_secret',
            'environment' => 'test',
            'is_active' => true,
        ]);
        Http::fake();

        $this->withToken($seller->createToken('api')->plainTextToken)
            ->postJson('/api/v1/buyer/listings/'.$listing->slug.'/razorpay-order', ['percentage' => '100'])
            ->assertForbidden();

        $this->assertDatabaseCount('listing_purchases', 0);
        Http::assertNothingSent();
    }

    public function test_authorized_razorpay_payments_are_captured_before_marking_paid(): void
    {
        [, $buyer, $listing] = $this->publishedListing();
        PaymentGatewaySetting::query()->create([
            'gateway' => 'razorpay',
            'key_id' => 'rzp_test_public',
            'key_secret' => 'test_secret',
            'environment' => 'test',
            'is_active' => true,
        ]);
        Http::fake([
            'api.razorpay.com/v1/orders' => Http::response([
                'id' => 'order_test_capture',
                'amount' => $listing->asking_price_minor,
                'currency' => 'INR',
            ], 201),
            'api.razorpay.com/v1/payments/pay_test_capture' => Http::response([
                'id' => 'pay_test_capture',
                'order_id' => 'order_test_capture',
                'amount' => $listing->asking_price_minor,
                'currency' => 'INR',
                'status' => 'authorized',
            ]),
            'api.razorpay.com/v1/payments/pay_test_capture/capture' => Http::response([
                'id' => 'pay_test_capture',
                'order_id' => 'order_test_capture',
                'amount' => $listing->asking_price_minor,
                'currency' => 'INR',
                'status' => 'captured',
            ]),
        ]);
        $token = $buyer->createToken('api')->plainTextToken;

        $this->withToken($token)
            ->postJson('/api/v1/buyer/listings/'.$listing->slug.'/razorpay-order', ['percentage' => '100'])
            ->assertCreated();

        $signature = hash_hmac('sha256', 'order_test_capture|pay_test_capture', 'test_secret');
        $this->postJson('/api/v1/buyer/razorpay/verify', [
            'razorpay_order_id' => 'order_test_capture',
            'razorpay_payment_id' => 'pay_test_capture',
            'razorpay_signature' => $signature,
        ])->assertOk()->assertJsonPath('data.status', 'paid');

        Http::assertSent(fn ($request) => $request->method() === 'POST'
            && $request->url() === 'https://api.razorpay.com/v1/payments/pay_test_capture/capture'
            && $request->data()['amount'] === $listing->asking_price_minor);
    }

    public function test_invalid_signature_does_not_mark_a_payment_paid(): void
    {
        [, $buyer, $listing] = $this->publishedListing();
        PaymentGatewaySetting::query()->create([
            'gateway' => 'razorpay',
            'key_id' => 'rzp_test_public',
            'key_secret' => 'test_secret',
            'environment' => 'test',
            'is_active' => true,
        ]);
        Http::fake([
            'api.razorpay.com/v1/orders' => Http::response([
                'id' => 'order_test_456',
                'amount' => $listing->asking_price_minor,
                'currency' => 'INR',
            ], 201),
        ]);

        $this->withToken($buyer->createToken('api')->plainTextToken)
            ->postJson('/api/v1/buyer/listings/'.$listing->slug.'/razorpay-order', ['percentage' => '100'])
            ->assertCreated();

        $this->postJson('/api/v1/buyer/razorpay/verify', [
            'razorpay_order_id' => 'order_test_456',
            'razorpay_payment_id' => 'pay_test_456',
            'razorpay_signature' => str_repeat('0', 64),
        ])->assertUnprocessable();

        $this->assertDatabaseHas('listing_purchases', [
            'razorpay_order_id' => 'order_test_456',
            'status' => 'pending',
            'razorpay_payment_id' => null,
        ]);

        Http::assertNotSent(fn ($request) => str_contains($request->url(), '/payments/'));
    }

    public function test_buyer_can_make_percentage_installments_until_the_listing_is_fully_paid(): void
    {
        [, $buyer, $listing] = $this->publishedListing();
        $otherBuyer = User::factory()->create();
        PaymentGatewaySetting::query()->create([
            'gateway' => 'razorpay',
            'key_id' => 'rzp_test_public',
            'key_secret' => 'test_secret',
            'environment' => 'test',
            'is_active' => true,
        ]);

        $orders = [];
        Http::fake(function ($request) use (&$orders) {
            if ($request->url() === 'https://api.razorpay.com/v1/orders') {
                $number = count($orders) + 1;
                $orderId = 'order_installment_'.$number;
                $orders[$orderId] = (int) $request['amount'];

                return Http::response([
                    'id' => $orderId,
                    'amount' => $request['amount'],
                    'currency' => 'INR',
                ], 201);
            }

            if (preg_match('/\/payments\/pay_installment_(\d+)$/', $request->url(), $matches)) {
                $number = $matches[1];
                $paymentId = 'pay_installment_'.$number;
                $orderId = 'order_installment_'.$number;

                return Http::response([
                    'id' => $paymentId,
                    'order_id' => $orderId,
                    'amount' => $orders[$orderId],
                    'currency' => 'INR',
                    'status' => 'captured',
                ]);
            }

            return Http::response([], 404);
        });

        $token = $buyer->createToken('api')->plainTextToken;
        $firstOrder = $this->withToken($token)
            ->postJson('/api/v1/buyer/listings/'.$listing->slug.'/razorpay-order', ['percentage' => '25'])
            ->assertCreated()
            ->assertJsonPath('data.amount', 6250000)
            ->assertJsonPath('data.percentage', 25)
            ->json('data');

        $firstSignature = hash_hmac(
            'sha256',
            $firstOrder['order_id'].'|pay_installment_1',
            'test_secret',
        );
        $this->postJson('/api/v1/buyer/razorpay/verify', [
            'razorpay_order_id' => $firstOrder['order_id'],
            'razorpay_payment_id' => 'pay_installment_1',
            'razorpay_signature' => $firstSignature,
        ])
            ->assertOk()
            ->assertJsonPath('data.purchase_status', 'partial')
            ->assertJsonPath('data.paid_amount_minor', 6250000)
            ->assertJsonPath('data.remaining_amount_minor', 18750000);

        $this->withToken($token)
            ->getJson('/api/v1/buyer/listings/'.$listing->slug.'/payment-summary')
            ->assertOk()
            ->assertJsonPath('data.status', 'partial')
            ->assertJsonPath('data.paid_amount_minor', 6250000)
            ->assertJsonPath('data.remaining_amount_minor', 18750000);

        $this->withToken($token)
            ->getJson('/api/v1/listings/'.$listing->slug)
            ->assertOk();

        $this->withToken($otherBuyer->createToken('api')->plainTextToken)
            ->getJson('/api/v1/listings/'.$listing->slug)
            ->assertNotFound();

        $this->withToken($token)
            ->postJson('/api/v1/buyer/listings/'.$listing->slug.'/razorpay-order', ['percentage' => '100'])
            ->assertUnprocessable();

        $secondOrder = $this->withToken($token)
            ->postJson('/api/v1/buyer/listings/'.$listing->slug.'/razorpay-order', ['percentage' => 'remaining'])
            ->assertCreated()
            ->assertJsonPath('data.amount', 18750000)
            ->assertJsonPath('data.percentage', 75)
            ->json('data');

        $secondSignature = hash_hmac(
            'sha256',
            $secondOrder['order_id'].'|pay_installment_2',
            'test_secret',
        );
        $this->postJson('/api/v1/buyer/razorpay/verify', [
            'razorpay_order_id' => $secondOrder['order_id'],
            'razorpay_payment_id' => 'pay_installment_2',
            'razorpay_signature' => $secondSignature,
        ])
            ->assertOk()
            ->assertJsonPath('data.purchase_status', 'paid')
            ->assertJsonPath('data.remaining_amount_minor', 0);

        $this->assertDatabaseCount('listing_purchases', 2);
        $this->assertDatabaseHas('listing_purchases', [
            'listing_id' => $listing->id,
            'buyer_id' => $buyer->id,
            'amount_minor' => 6250000,
            'total_amount_minor' => 25000000,
            'percentage' => 25,
            'status' => 'paid',
        ]);
        $this->assertDatabaseHas('listing_purchases', [
            'listing_id' => $listing->id,
            'buyer_id' => $buyer->id,
            'amount_minor' => 18750000,
            'total_amount_minor' => 25000000,
            'percentage' => 75,
            'status' => 'paid',
        ]);
    }

    public function test_listing_exposes_only_the_sellers_profile_photo_url(): void
    {
        Storage::fake('public');
        [$seller, , $listing] = $this->publishedListing();
        $path = 'profile-images/'.$seller->id.'/avatar.png';
        Storage::disk('public')->put($path, 'image-content');
        $seller->profile()->update(['profile_image' => $path]);

        $this->getJson('/api/v1/listings/'.$listing->slug)
            ->assertOk()
            ->assertJsonPath('data.seller_profile_image_url', Storage::disk('public')->url($path))
            ->assertJsonMissingPath('data.seller.email');
    }

    private function publishedListing(): array
    {
        $seller = User::factory()->create();
        $buyer = User::factory()->create();
        $industry = Industry::query()->where('slug', 'technology')->firstOrFail();
        $category = Category::query()->where('slug', 'software')->firstOrFail();
        $company = Company::query()->create([
            'seller_id' => $seller->id,
            'industry_id' => $industry->id,
            'category_id' => $category->id,
            'company_name' => 'Test Company Private Limited',
            'public_name' => 'Test Company for Sale',
            'slug' => 'test-company-for-sale-'.$seller->id,
            'business_type' => 'share_sale',
            'status' => 'active',
        ]);
        $listing = Listing::query()->create([
            'company_id' => $company->id,
            'seller_id' => $seller->id,
            'title' => 'Test Company for Sale',
            'slug' => 'test-company-listing-'.$seller->id,
            'short_description' => 'A fictional company used by payment tests.',
            'description' => 'Payment integration test listing.',
            'asking_price_minor' => 25000000,
            'currency' => 'INR',
            'listing_type' => 'share_sale',
            'visibility' => 'public',
            'status' => ListingStatus::Published,
            'published_at' => now(),
            'custom_details' => [],
        ]);

        return [$seller, $buyer, $listing];
    }
}
