<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('company_setup_submissions', function (Blueprint $table): void {
            $table->index(
                ['registry_submission_id', 'created_at', 'id'],
                'company_setup_submissions_latest_idx',
            );
        });
    }

    public function down(): void
    {
        Schema::table('company_setup_submissions', function (Blueprint $table): void {
            $table->dropIndex('company_setup_submissions_latest_idx');
        });
    }
};
