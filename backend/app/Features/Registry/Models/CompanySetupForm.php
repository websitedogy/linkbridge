<?php

namespace App\Features\Registry\Models;

use App\Features\Auth\Models\User;
use App\Features\Companies\Enums\CompanyType;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Validation\ValidationException;

class CompanySetupForm extends Model
{
    use HasUuids;

    /**
     * @return list<array<string, mixed>>
     */
    public static function defaultListingFields(): array
    {
        return [
            ['key' => 'listing_title', 'label' => 'Listing title', 'type' => 'text', 'required' => true],
            ['key' => 'industry_id', 'label' => 'Industry', 'type' => 'industry', 'required' => true, 'visible_to_buyers' => false],
            ['key' => 'category_id', 'label' => 'Category', 'type' => 'category', 'required' => true, 'visible_to_buyers' => false],
            ['key' => 'business_type', 'label' => 'Type of sale', 'type' => 'business_type', 'required' => true, 'visible_to_buyers' => false],
            ['key' => 'asking_price', 'label' => 'Asking price (INR)', 'type' => 'number', 'required' => true],
            ['key' => 'short_description', 'label' => 'Short summary', 'type' => 'textarea', 'required' => true],
            ['key' => 'description', 'label' => 'Detailed description', 'type' => 'textarea', 'required' => true],
            ['key' => 'revenue_min', 'label' => 'Minimum annual revenue (INR)', 'type' => 'number', 'required' => false],
            ['key' => 'revenue_max', 'label' => 'Maximum annual revenue (INR)', 'type' => 'number', 'required' => false],
            ['key' => 'profit_min', 'label' => 'Minimum annual profit (INR)', 'type' => 'number', 'required' => false],
            ['key' => 'profit_max', 'label' => 'Maximum annual profit (INR)', 'type' => 'number', 'required' => false],
            ['key' => 'employee_min', 'label' => 'Minimum employees', 'type' => 'number', 'required' => false],
            ['key' => 'employee_max', 'label' => 'Maximum employees', 'type' => 'number', 'required' => false],
            ['key' => 'website', 'label' => 'Company website', 'type' => 'url', 'required' => false],
            ['key' => 'images', 'label' => 'Company images', 'type' => 'images', 'required' => false],
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function defaultLlpFields(): array
    {
        return [
            ['key' => 'listing_title', 'label' => 'LLP Company Name', 'type' => 'text', 'required' => true, 'section' => 'Company Details'],
            ['key' => 'llpin_number', 'label' => 'LLPIN Number', 'type' => 'text', 'required' => false, 'section' => 'Company Details'],
            ['key' => 'date_of_incorporation', 'label' => 'Date of Incorporation', 'type' => 'date', 'required' => false, 'section' => 'Company Details'],
            ['key' => 'category_id', 'label' => 'Business Category', 'type' => 'category', 'required' => true, 'section' => 'Company Details'],
            ['key' => 'short_description', 'label' => 'Business Description', 'type' => 'textarea', 'required' => true, 'section' => 'Company Details'],
            ['key' => 'registered_office_address', 'label' => 'Registered Office Address', 'type' => 'textarea', 'required' => false, 'section' => 'Company Details'],
            ['key' => 'state', 'label' => 'State', 'type' => 'text', 'required' => false, 'section' => 'Company Details'],
            ['key' => 'city', 'label' => 'City', 'type' => 'text', 'required' => false, 'section' => 'Company Details'],
            ['key' => 'pin_code', 'label' => 'PIN Code', 'type' => 'text', 'required' => false, 'section' => 'Company Details'],
            ['key' => 'website', 'label' => 'Website URL', 'type' => 'url', 'required' => false, 'section' => 'Company Details'],
            ['key' => 'business_status', 'label' => 'Current Business Status', 'type' => 'select', 'required' => false, 'options' => ['active' => 'Active', 'inactive' => 'Inactive'], 'section' => 'Company Details'],

            ['key' => 'seller_full_name', 'label' => 'Seller Full Name', 'type' => 'text', 'required' => false, 'visible_to_buyers' => false, 'section' => 'Seller Details'],
            ['key' => 'mobile_number', 'label' => 'Mobile Number', 'type' => 'text', 'required' => false, 'visible_to_buyers' => false, 'section' => 'Seller Details'],
            ['key' => 'email_address', 'label' => 'Email Address', 'type' => 'email', 'required' => false, 'visible_to_buyers' => false, 'section' => 'Seller Details'],
            ['key' => 'whatsapp_number', 'label' => 'WhatsApp Number', 'type' => 'text', 'required' => false, 'visible_to_buyers' => false, 'section' => 'Seller Details'],
            ['key' => 'seller_type', 'label' => 'Seller Type', 'type' => 'select', 'required' => false, 'options' => ['partner' => 'Partner', 'designated_partner' => 'Designated Partner', 'authorized_representative' => 'Authorized Representative'], 'visible_to_buyers' => false, 'section' => 'Seller Details'],
            ['key' => 'ownership_percentage', 'label' => 'Ownership Percentage', 'type' => 'number', 'required' => false, 'visible_to_buyers' => false, 'section' => 'Seller Details'],
            ['key' => 'id_proof', 'label' => 'ID Proof', 'type' => 'file', 'required' => false, 'visible_to_buyers' => false, 'section' => 'Seller Details'],
            ['key' => 'seller_address', 'label' => 'Address', 'type' => 'textarea', 'required' => false, 'visible_to_buyers' => false, 'section' => 'Seller Details'],

            ['key' => 'asking_price', 'label' => 'Asking Price', 'type' => 'number', 'required' => true, 'section' => 'LLP Financial Details'],
            ['key' => 'annual_turnover', 'label' => 'Annual Turnover', 'type' => 'number', 'required' => false, 'section' => 'LLP Financial Details'],
            ['key' => 'annual_profit', 'label' => 'Annual Profit', 'type' => 'number', 'required' => false, 'section' => 'LLP Financial Details'],
            ['key' => 'capital_contribution', 'label' => 'Total Capital Contribution', 'type' => 'number', 'required' => false, 'section' => 'LLP Financial Details'],
            ['key' => 'outstanding_loans', 'label' => 'Outstanding Loans', 'type' => 'number', 'required' => false, 'section' => 'LLP Financial Details'],
            ['key' => 'pending_liabilities', 'label' => 'Pending Liabilities', 'type' => 'number', 'required' => false, 'section' => 'LLP Financial Details'],
            ['key' => 'gst_registration', 'label' => 'GST Registration', 'type' => 'select', 'required' => false, 'options' => ['yes' => 'Yes', 'no' => 'No'], 'section' => 'LLP Financial Details'],
            ['key' => 'gst_number', 'label' => 'GST Number', 'type' => 'text', 'required' => false, 'section' => 'LLP Financial Details'],
            ['key' => 'bank_account_status', 'label' => 'Bank Account Status', 'type' => 'select', 'required' => false, 'options' => ['active' => 'Active', 'inactive' => 'Inactive', 'closed' => 'Closed'], 'section' => 'LLP Financial Details'],

            ['key' => 'mca_filing_status', 'label' => 'MCA Filing Status', 'type' => 'select', 'required' => false, 'options' => ['up_to_date' => 'Up to date', 'pending' => 'Pending', 'overdue' => 'Overdue'], 'section' => 'Legal & Compliance Details'],
            ['key' => 'annual_returns_filed', 'label' => 'Latest Annual Returns Filed', 'type' => 'select', 'required' => false, 'options' => ['yes' => 'Yes', 'no' => 'No'], 'section' => 'Legal & Compliance Details'],
            ['key' => 'income_tax_returns_filed', 'label' => 'Income Tax Returns Filed', 'type' => 'select', 'required' => false, 'options' => ['yes' => 'Yes', 'no' => 'No'], 'section' => 'Legal & Compliance Details'],
            ['key' => 'gst_returns_status', 'label' => 'GST Returns Status', 'type' => 'select', 'required' => false, 'options' => ['up_to_date' => 'Up to date', 'pending' => 'Pending', 'not_applicable' => 'Not applicable'], 'section' => 'Legal & Compliance Details'],
            ['key' => 'legal_cases', 'label' => 'Any Legal Cases', 'type' => 'select', 'required' => false, 'options' => ['yes' => 'Yes', 'no' => 'No'], 'section' => 'Legal & Compliance Details'],
            ['key' => 'pending_notices', 'label' => 'Any Pending Notices', 'type' => 'select', 'required' => false, 'options' => ['yes' => 'Yes', 'no' => 'No'], 'section' => 'Legal & Compliance Details'],
            ['key' => 'existing_agreements', 'label' => 'Existing Agreements', 'type' => 'textarea', 'required' => false, 'section' => 'Legal & Compliance Details'],
            ['key' => 'number_of_partners', 'label' => 'Number of Partners', 'type' => 'number', 'required' => false, 'section' => 'Legal & Compliance Details'],

            ['key' => 'expected_selling_price', 'label' => 'Expected Selling Price', 'type' => 'number', 'required' => false, 'section' => 'Sale Details'],
            ['key' => 'negotiable', 'label' => 'Negotiable', 'type' => 'select', 'required' => false, 'options' => ['yes' => 'Yes', 'no' => 'No'], 'section' => 'Sale Details'],
            ['key' => 'reason_for_selling', 'label' => 'Reason for Selling', 'type' => 'textarea', 'required' => false, 'section' => 'Sale Details'],
            ['key' => 'included_assets', 'label' => 'Included Assets', 'type' => 'textarea', 'required' => false, 'section' => 'Sale Details'],
            ['key' => 'included_liabilities', 'label' => 'Included Liabilities', 'type' => 'textarea', 'required' => false, 'section' => 'Sale Details'],
            ['key' => 'ownership_transfer_details', 'label' => 'Ownership Transfer Details', 'type' => 'textarea', 'required' => false, 'section' => 'Sale Details'],
            ['key' => 'preferred_deal_closure_date', 'label' => 'Preferred Deal Closure Date', 'type' => 'date', 'required' => false, 'section' => 'Sale Details'],

            ['key' => 'certificate_of_incorporation', 'label' => 'Certificate of Incorporation', 'type' => 'file', 'required' => false, 'visible_to_buyers' => false, 'section' => 'Documents Upload'],
            ['key' => 'llp_agreement', 'label' => 'LLP Agreement', 'type' => 'file', 'required' => false, 'visible_to_buyers' => false, 'section' => 'Documents Upload'],
            ['key' => 'pan_card', 'label' => 'PAN Card', 'type' => 'file', 'required' => false, 'visible_to_buyers' => false, 'section' => 'Documents Upload'],
            ['key' => 'gst_certificate', 'label' => 'GST Certificate', 'type' => 'file', 'required' => false, 'visible_to_buyers' => false, 'section' => 'Documents Upload'],
            ['key' => 'latest_financial_statements', 'label' => 'Latest Financial Statements', 'type' => 'file', 'required' => false, 'visible_to_buyers' => false, 'section' => 'Documents Upload'],
            ['key' => 'bank_statement', 'label' => 'Bank Statement', 'type' => 'file', 'required' => false, 'visible_to_buyers' => false, 'section' => 'Documents Upload'],
            ['key' => 'mca_master_data', 'label' => 'MCA Master Data', 'type' => 'file', 'required' => false, 'visible_to_buyers' => false, 'section' => 'Documents Upload'],
            ['key' => 'partner_details', 'label' => 'Partner Details', 'type' => 'files', 'required' => false, 'visible_to_buyers' => false, 'section' => 'Documents Upload'],
            ['key' => 'other_supporting_documents', 'label' => 'Other Supporting Documents', 'type' => 'files', 'required' => false, 'visible_to_buyers' => false, 'section' => 'Documents Upload'],
        ];
    }

    protected $fillable = [
        'title',
        'slug',
        'company_type',
        'description',
        'fields',
        'is_active',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'company_type' => CompanyType::class,
            'fields' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function getCompanyTypeLabelAttribute(): string
    {
        $raw = $this->attributes['company_type'] ?? null;
        if (! $raw) {
            return '';
        }

        return CompanyType::tryFrom($raw)?->label() ?? \Illuminate\Support\Str::headline(str_replace('-', ' ', (string) $raw));
    }

    public function scopeActiveForCompanyType(Builder $query, CompanyType|string $companyType): Builder
    {
        $value = $companyType instanceof CompanyType ? $companyType->value : (string) $companyType;

        return $query
            ->where('company_type', $value)
            ->where('is_active', true);
    }

    protected static function booted(): void
    {
        static::saving(function (self $form): void {
            $fields = $form->schemaFields();
            $keys = array_column($fields, 'key');
            $validKeys = array_filter($keys, fn ($key): bool => is_string($key)
                && preg_match('/^[a-z][a-z0-9_]{0,62}$/', $key) === 1);
            if (count($keys) !== count($validKeys) || count($keys) !== count(array_unique($keys))) {
                throw ValidationException::withMessages([
                    'fields' => ['Each form question needs a unique key using lowercase letters, numbers, and underscores.'],
                ]);
            }

            $validTypes = [
                'text',
                'textarea',
                'number',
                'email',
                'url',
                'date',
                'select',
                'radio',
                'checkboxes',
                'industry',
                'category',
                'business_type',
                'image',
                'images',
                'file',
                'files',
            ];
            foreach ($fields as $field) {
                if (! is_string($field['label'] ?? null)
                    || trim($field['label']) === ''
                    || ! in_array($field['type'] ?? null, $validTypes, true)
                    || (in_array($field['type'] ?? null, ['select', 'radio', 'checkboxes'], true)
                        && ($field['options'] ?? []) === [])) {
                    throw ValidationException::withMessages([
                        'fields' => ['Every question needs a label, a supported type, and choices where required.'],
                    ]);
                }
            }
        });

        static::saved(function (self $form): void {
            cache()->forget('ref.company_types');
            if ($form->is_active) {
                $typeVal = $form->company_type instanceof CompanyType ? $form->company_type->value : (string) $form->company_type;

                self::query()
                    ->where('company_type', $typeVal)
                    ->where('is_active', true)
                    ->where('id', '<>', $form->id)
                    ->update(['is_active' => false]);
            }
        });

        static::deleted(function (): void {
            cache()->forget('ref.company_types');
        });
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function schemaFields(): array
    {
        return array_map(function (array $field): array {
            $options = $field['options'] ?? [];
            if (is_string($options)) {
                $options = collect(preg_split('/\R/', $options) ?: [])
                    ->mapWithKeys(function (string $option): array {
                        $option = trim($option);
                        if ($option === '') {
                            return [];
                        }

                        [$value, $label] = array_pad(explode('|', $option, 2), 2, null);
                        $value = trim($value);

                        return [$value => trim((string) ($label ?? $value))];
                    })
                    ->all();
            }

            return [
                ...$field,
                'options' => is_array($options) ? $options : [],
                'required' => (bool) ($field['required'] ?? false),
                'visible_to_buyers' => (bool) ($field['visible_to_buyers'] ?? true),
                'section' => trim((string) ($field['section'] ?? '')),
            ];
        }, array_values(array_filter($this->fields ?? [], 'is_array')));
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function submissions(): HasMany
    {
        return $this->hasMany(CompanySetupSubmission::class, 'form_id');
    }
}
