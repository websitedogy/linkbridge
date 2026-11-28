<?php

namespace Database\Seeders;

use App\Features\Companies\Enums\CompanyType;
use App\Features\Registry\Models\CompanySetupForm;
use Illuminate\Database\Seeder;

class CompanySetupFormSeeder extends Seeder
{
    public function run(): void
    {
        CompanySetupForm::query()->firstOrCreate(
            ['slug' => 'llp-company-listing-setup'],
            [
                'title' => 'LLP Company Setup',
                'company_type' => CompanyType::Llp,
                'description' => 'Complete the LLP, seller, financial, compliance, sale, and document details for admin review.',
                'is_active' => true,
                'fields' => CompanySetupForm::defaultLlpFields(),
            ],
        );
    }
}
