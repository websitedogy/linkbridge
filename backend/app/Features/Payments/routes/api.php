<?php

use App\Features\Payments\Http\Controllers\Api\RazorpayPaymentController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->prefix('buyer')->group(function (): void {
    Route::get('listings/{slug}/payment-summary', [RazorpayPaymentController::class, 'paymentSummary']);
    Route::post('listings/{slug}/razorpay-order', [RazorpayPaymentController::class, 'createOrder']);
    Route::post('razorpay/verify', [RazorpayPaymentController::class, 'verifyPayment']);
});
