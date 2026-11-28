<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('companies', function (Blueprint $table): void {
            $table->string('company_type')->nullable()->index();
        });

        DB::table('companies')
            ->join('listings', 'listings.company_id', '=', 'companies.id')
            ->join('company_setup_submissions', 'company_setup_submissions.listing_id', '=', 'listings.id')
            ->join('registry_submissions', 'registry_submissions.id', '=', 'company_setup_submissions.registry_submission_id')
            ->where('company_setup_submissions.status', 'approved')
            ->whereNull('companies.company_type')
            ->select('companies.id', 'registry_submissions.company_type')
            ->orderBy('companies.id')
            ->get()
            ->each(fn (object $row) => DB::table('companies')
                ->where('id', $row->id)
                ->update(['company_type' => $row->company_type]));
    }

    public function down(): void
    {
        Schema::table('companies', function (Blueprint $table): void {
            $table->dropColumn('company_type');
        });
    }
};
