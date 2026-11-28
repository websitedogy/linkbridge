<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('listing_purchases', function (Blueprint $table) {
            $table->unsignedBigInteger('total_amount_minor')->default(0);
            $table->decimal('percentage', 5, 2)->default(100);
            $table->index(['listing_id', 'buyer_id', 'status']);
        });

        DB::table('listing_purchases')
            ->where('total_amount_minor', 0)
            ->update(['total_amount_minor' => DB::raw('amount_minor')]);
    }

    public function down(): void
    {
        Schema::table('listing_purchases', function (Blueprint $table) {
            $table->dropIndex(['listing_id', 'buyer_id', 'status']);
            $table->dropColumn(['total_amount_minor', 'percentage']);
        });
    }
};
