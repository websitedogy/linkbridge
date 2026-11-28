<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_gateway_settings', function (Blueprint $table) {
            $table->id();
            $table->string('gateway')->unique();
            $table->string('key_id')->nullable();
            $table->text('key_secret')->nullable();
            $table->string('environment')->default('test');
            $table->boolean('is_active')->default(false);
            $table->timestamps();
        });

        Schema::create('listing_purchases', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('buyer_id');
            $table->uuid('listing_id');
            $table->string('razorpay_order_id')->nullable()->unique();
            $table->string('razorpay_payment_id')->nullable()->unique();
            $table->unsignedBigInteger('amount_minor');
            $table->char('currency', 3);
            $table->string('status')->default('pending')->index();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();

            $table->foreign('buyer_id')->references('id')->on('users')->restrictOnDelete();
            $table->foreign('listing_id')->references('id')->on('listings')->restrictOnDelete();
            $table->index(['buyer_id', 'status']);
            $table->index(['listing_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('listing_purchases');
        Schema::dropIfExists('payment_gateway_settings');
    }
};
