<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('registry_submissions', function (Blueprint $table): void {
            $table->uuid('reviewed_by')->nullable()->after('status');
            $table->timestamp('reviewed_at')->nullable()->after('reviewed_by');
            $table->text('admin_note')->nullable()->after('reviewed_at');
            $table->foreign('reviewed_by')->references('id')->on('users')->nullOnDelete();
        });

        Schema::create('company_setup_forms', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->json('fields');
            $table->boolean('is_active')->default(false)->index();
            $table->uuid('created_by')->nullable();
            $table->timestamps();

            $table->foreign('created_by')->references('id')->on('users')->nullOnDelete();
        });

        Schema::create('company_setup_submissions', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->uuid('registry_submission_id');
            $table->uuid('user_id');
            $table->uuid('form_id');
            $table->uuid('listing_id')->nullable();
            $table->json('answers');
            $table->string('status')->default('pending')->index();
            $table->uuid('reviewed_by')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->text('admin_note')->nullable();
            $table->timestamps();

            $table->foreign('registry_submission_id')->references('id')->on('registry_submissions')->cascadeOnDelete();
            $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete();
            $table->foreign('form_id')->references('id')->on('company_setup_forms')->restrictOnDelete();
            $table->foreign('listing_id')->references('id')->on('listings')->nullOnDelete();
            $table->foreign('reviewed_by')->references('id')->on('users')->nullOnDelete();
            $table->index(['registry_submission_id', 'status']);
            $table->index('user_id');
        });

        Schema::table('listings', function (Blueprint $table): void {
            $table->json('custom_details')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('listings', function (Blueprint $table): void {
            $table->dropColumn('custom_details');
        });

        Schema::dropIfExists('company_setup_submissions');
        Schema::dropIfExists('company_setup_forms');

        Schema::table('registry_submissions', function (Blueprint $table): void {
            $table->dropForeign(['reviewed_by']);
            $table->dropColumn(['reviewed_by', 'reviewed_at', 'admin_note']);
        });
    }
};
