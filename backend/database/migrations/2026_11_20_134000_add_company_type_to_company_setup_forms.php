<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('company_setup_forms', function (Blueprint $table): void {
            $table->string('company_type')->default('llp')->after('slug');
            $table->index(['company_type', 'is_active'], 'company_setup_forms_type_active_idx');
        });
    }

    public function down(): void
    {
        Schema::table('company_setup_forms', function (Blueprint $table): void {
            $table->dropIndex('company_setup_forms_type_active_idx');
            $table->dropColumn('company_type');
        });
    }
};
