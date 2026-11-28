<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('listings', function (Blueprint $table): void {
            $table->boolean('is_featured')->default(false);
            $table->index(
                ['status', 'visibility', 'is_featured', 'published_at'],
                'listings_featured_visibility_idx',
            );
        });
    }

    public function down(): void
    {
        Schema::table('listings', function (Blueprint $table): void {
            $table->dropIndex('listings_featured_visibility_idx');
            $table->dropColumn('is_featured');
        });
    }
};
