<?php

namespace App\Features\Admin\Services;

use App\Features\Auth\Enums\VerificationStatus;
use App\Features\Auth\Models\User;
use App\Features\Companies\Enums\CompanyType;
use App\Features\Companies\Services\CompanyService;
use App\Features\Core\Services\AuditLogger;
use App\Features\Directory\Models\Category;
use App\Features\Listings\Enums\ListingStatus;
use App\Features\Listings\Models\ListingMedia;
use App\Features\Listings\Services\ListingService;
use App\Features\Registry\Enums\RegistrySubmissionStatus;
use App\Features\Registry\Models\CompanySetupSubmission;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CompanySetupSubmissionReviewService
{
    public function __construct(
        private readonly AuditLogger $audit,
        private readonly CompanyService $companies,
        private readonly ListingService $listings,
    ) {}

    public function approve(CompanySetupSubmission $submission, User $admin): CompanySetupSubmission
    {
        return DB::transaction(function () use ($submission, $admin): CompanySetupSubmission {
            $submission = CompanySetupSubmission::query()
                ->whereKey($submission->id)
                ->lockForUpdate()
                ->firstOrFail();
            $this->ensurePending($submission);
            $submission->loadMissing(['registrySubmission', 'user', 'form']);
            $registry = $submission->registrySubmission;
            if ($registry->status !== RegistrySubmissionStatus::Approved) {
                throw ValidationException::withMessages([
                    'registry_submission' => ['Registry details must be approved before publishing this listing.'],
                ]);
            }
            $answers = $submission->answers;
            $fields = $submission->form->schemaFields();
            $category = Category::query()->findOrFail($answers['category_id']);
            $businessType = $answers['business_type'] ?? (
                $registry->company_type === CompanyType::Llp ? 'partnership_interest' : 'share_sale'
            );
            $askingPriceMinor = $this->moneyInMinorUnits($answers['asking_price']);
            $revenueMinMinor = $this->moneyInMinorUnits($answers['revenue_min'] ?? null);
            $revenueMaxMinor = $this->moneyInMinorUnits($answers['revenue_max'] ?? null);
            $profitMinMinor = $this->moneyInMinorUnits($answers['profit_min'] ?? null);
            $profitMaxMinor = $this->moneyInMinorUnits($answers['profit_max'] ?? null);

            $company = $this->companies->create($submission->user, [
                'industry_id' => $answers['industry_id'] ?? $category->industry_id,
                'category_id' => $category->id,
                'company_name' => $registry->company_name,
                'public_name' => $registry->company_name,
                'country' => 'India',
                'state' => $this->locationPart($registry->location, -2),
                'city' => $this->locationPart($registry->location, 0),
                'employee_count' => $answers['employee_max'] ?? null,
                'website' => $answers['website'] ?? null,
                'business_type' => $businessType,
                'company_type' => $registry->company_type,
                'description' => $answers['description'] ?? $answers['short_description'],
                'financials' => [
                    'asking_price_minor' => $askingPriceMinor,
                    'revenue_min_minor' => $revenueMinMinor,
                    'revenue_max_minor' => $revenueMaxMinor,
                    'profit_min_minor' => $profitMinMinor,
                    'profit_max_minor' => $profitMaxMinor,
                ],
            ]);
            $company->update(['verification_status' => VerificationStatus::Verified]);

            $listing = $this->listings->create($submission->user, [
                'company_id' => $company->id,
                'title' => $answers['listing_title'],
                'short_description' => $answers['short_description'],
                'description' => $answers['description'] ?? null,
                'asking_price' => $askingPriceMinor,
                'revenue_min' => $revenueMinMinor,
                'revenue_max' => $revenueMaxMinor,
                'profit_min' => $profitMinMinor,
                'profit_max' => $profitMaxMinor,
                'employee_min' => $answers['employee_min'] ?? null,
                'employee_max' => $answers['employee_max'] ?? null,
            ]);

            $listing->update([
                'custom_details' => $this->buyerDetails($fields, $answers),
                'status' => ListingStatus::Published,
                'published_at' => now(),
            ]);

            $this->attachImages($listing, $fields, $answers);

            $submission->update([
                'status' => 'approved',
                'listing_id' => $listing->id,
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
                'admin_note' => null,
            ]);
            $this->audit->log('company_setup.approved', $submission, $admin, [
                'listing_id' => $listing->id,
            ]);

            return $submission->refresh()->load(['registrySubmission', 'form', 'listing']);
        });
    }

    public function reject(
        CompanySetupSubmission $submission,
        User $admin,
        string $note,
    ): CompanySetupSubmission {
        $submission = DB::transaction(function () use ($submission, $admin, $note): CompanySetupSubmission {
            $submission = CompanySetupSubmission::query()
                ->whereKey($submission->id)
                ->lockForUpdate()
                ->firstOrFail();
            $this->ensurePending($submission);
            $submission->update([
                'status' => 'rejected',
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
                'admin_note' => $note,
            ]);
            $this->audit->log('company_setup.rejected', $submission, $admin);

            return $submission;
        });

        return $submission->refresh()->load(['registrySubmission', 'form']);
    }

    private function ensurePending(CompanySetupSubmission $submission): void
    {
        if ($submission->status !== 'pending') {
            throw ValidationException::withMessages([
                'status' => ['This setup submission has already been reviewed.'],
            ]);
        }
    }

    private function buyerDetails(array $fields, array $answers): array
    {
        $reserved = [
            'listing_title',
            'industry_id',
            'category_id',
            'business_type',
            'short_description',
            'asking_price',
            'description',
            'revenue_min',
            'revenue_max',
            'profit_min',
            'profit_max',
            'employee_min',
            'employee_max',
            'images',
            'image',
            'file',
            'files',
        ];

        return collect($fields)
            ->filter(fn (array $field): bool => $field['visible_to_buyers']
                && ! in_array($field['key'], $reserved, true)
                && ! in_array($field['type'], ['image', 'images', 'file', 'files'], true)
                && array_key_exists($field['key'], $answers))
            ->map(fn (array $field): array => [
                'key' => $field['key'],
                'label' => $field['label'],
                'value' => $this->displayValue($field, $answers[$field['key']]),
            ])
            ->values()
            ->all();
    }

    private function displayValue(array $field, mixed $value): mixed
    {
        if ($field['type'] === 'checkboxes' && is_array($value)) {
            return array_map(fn ($item) => $field['options'][$item] ?? $item, $value);
        }

        if (in_array($field['type'], ['select', 'radio'], true)) {
            return $field['options'][$value] ?? $value;
        }

        return $value;
    }

    private function attachImages($listing, array $fields, array $answers): void
    {
        $imageKeys = collect($fields)
            ->whereIn('type', ['image', 'images'])
            ->pluck('key')
            ->all();
        $images = collect($imageKeys)
            ->flatMap(fn (string $key): array => $answers[$key] ?? [])
            ->values();

        foreach ($images as $index => $image) {
            ListingMedia::query()->create([
                'listing_id' => $listing->id,
                'file_type' => 'image',
                'file_path' => $image['path'],
                'file_name' => $image['name'],
                'mime_type' => $image['mime_type'],
                'file_size' => $image['size'],
                'sort_order' => $index,
                'is_primary' => $index === 0,
            ]);
        }
    }

    private function locationPart(string $location, int $index): ?string
    {
        $parts = array_values(array_filter(array_map('trim', explode(',', $location))));
        if (count($parts) >= 2 && is_numeric($parts[0]) && is_numeric($parts[1])) {
            return null;
        }

        if ($index === -2 && count($parts) < 3) {
            return null;
        }

        if ($parts === [] || ! array_key_exists($index < 0 ? count($parts) + $index : $index, $parts)) {
            return null;
        }

        return $parts[$index < 0 ? count($parts) + $index : $index];
    }

    private function moneyInMinorUnits(mixed $amount): ?int
    {
        return $amount === null || $amount === '' ? null : (int) round((float) $amount * 100);
    }
}
