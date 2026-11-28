<?php

namespace Tests\Feature;

use App\Features\Admin\Filament\Pages\UpdatePassword;
use App\Features\Auth\Models\User;
use App\Features\Companies\Enums\CompanyType;
use App\Features\Registry\Filament\Resources\CompanySetupForms\Pages\CreateCompanySetupForm;
use App\Features\Registry\Models\CompanySetupForm;
use Database\Seeders\CompanySetupFormSeeder;
use Database\Seeders\RoleSeeder;
use Filament\Auth\Pages\Login;
use Filament\Facades\Filament;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Livewire\Livewire;
use Tests\TestCase;

class AdminPanelTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RoleSeeder::class, CompanySetupFormSeeder::class]);
    }

    public function test_guest_can_open_branded_admin_login_page(): void
    {
        $this->get('/admin/login')
            ->assertOk()
            ->assertSee('LinksBridge Admin');
    }

    public function test_active_admin_can_open_dashboard(): void
    {
        $admin = User::factory()->admin()->create();

        Filament::setCurrentPanel('admin');
        Livewire::test(Login::class)
            ->set('data.email', $admin->email)
            ->set('data.password', 'password')
            ->call('authenticate')
            ->assertRedirect('/admin');

        $this->get('/admin')
            ->assertOk()
            ->assertSee('Dashboard')
            ->assertSee('Registered CIN Users')
            ->assertSee('Setup Forms')
            ->assertDontSee('Welcome')
            ->assertDontSee('Featured Listings')
            ->assertDontSee('Registry CIN')
            ->assertSee('Setup Reviews');

        $this->get('/admin/company-setup-forms')
            ->assertOk()
            ->assertSee('LLP Company Setup');

        $this->get('/admin/company-setup-submissions')
            ->assertOk()
            ->assertSee('Setup submissions');

        $this->get('/admin/company-setup-forms/create')
            ->assertOk()
            ->assertSee('Select question type')
            ->assertSee('Add question')
            ->assertSee('Add document upload')
            ->assertSee('Make active for sellers');
    }

    public function test_admin_can_update_password_from_profile_page(): void
    {
        $admin = User::factory()->admin()->create();
        Filament::setCurrentPanel('admin');

        Livewire::test(Login::class)
            ->set('data.email', $admin->email)
            ->set('data.password', 'password')
            ->call('authenticate')
            ->assertRedirect('/admin');

        $this->get('/admin/profile')
            ->assertOk()
            ->assertSee('Update Password');

        Livewire::test(UpdatePassword::class)
            ->set('data.currentPassword', 'password')
            ->set('data.password', 'New-password-123!')
            ->set('data.passwordConfirmation', 'New-password-123!')
            ->call('save')
            ->assertHasNoErrors();

        $this->assertTrue(Hash::check('New-password-123!', $admin->fresh()->password));
    }

    public function test_non_staff_user_cannot_open_admin_dashboard(): void
    {
        $buyer = User::factory()->create();

        $this->assertFalse($buyer->canAccessPanel(Filament::getPanel('admin')));
    }

    public function test_seeded_llp_setup_form_has_all_requested_fields_and_document_uploads(): void
    {
        $form = CompanySetupForm::query()
            ->where('slug', 'llp-company-listing-setup')
            ->firstOrFail();
        $fields = $form->schemaFields();

        $this->assertSame([
            'LLP Company Name',
            'LLPIN Number',
            'Date of Incorporation',
            'Business Category',
            'Business Description',
            'Registered Office Address',
            'State',
            'City',
            'PIN Code',
            'Website URL',
            'Current Business Status',
            'Seller Full Name',
            'Mobile Number',
            'Email Address',
            'WhatsApp Number',
            'Seller Type',
            'Ownership Percentage',
            'ID Proof',
            'Address',
            'Asking Price',
            'Annual Turnover',
            'Annual Profit',
            'Total Capital Contribution',
            'Outstanding Loans',
            'Pending Liabilities',
            'GST Registration',
            'GST Number',
            'Bank Account Status',
            'MCA Filing Status',
            'Latest Annual Returns Filed',
            'Income Tax Returns Filed',
            'GST Returns Status',
            'Any Legal Cases',
            'Any Pending Notices',
            'Existing Agreements',
            'Number of Partners',
            'Expected Selling Price',
            'Negotiable',
            'Reason for Selling',
            'Included Assets',
            'Included Liabilities',
            'Ownership Transfer Details',
            'Preferred Deal Closure Date',
            'Certificate of Incorporation',
            'LLP Agreement',
            'PAN Card',
            'GST Certificate',
            'Latest Financial Statements',
            'Bank Statement',
            'MCA Master Data',
            'Partner Details',
            'Other Supporting Documents',
        ], array_column($fields, 'label'));
        $this->assertSame('Documents Upload', $fields[43]['section']);
        $this->assertSame('files', $fields[51]['type']);
        $this->assertFalse($fields[11]['visible_to_buyers']);
    }

    public function test_admin_can_create_a_setup_form_with_choice_questions(): void
    {
        $admin = User::factory()->admin()->create();
        $this->actingAs($admin);
        Filament::setCurrentPanel('admin');

        Livewire::test(CreateCompanySetupForm::class)
            ->set('data.title', 'Buyer onboarding')
            ->set('data.company_type', CompanyType::PvtLtd->value)
            ->call('addQuestion', 'radio')
            ->set('data.fields.1.key', 'sale_reason')
            ->set('data.fields.1.label', 'Reason for sale')
            ->set('data.fields.1.options.0', 'Growth plans')
            ->set('data.fields.1.options.1', 'Retirement')
            ->call('create')
            ->assertHasNoErrors()
            ->assertRedirect('/admin/company-setup-forms');

        $form = CompanySetupForm::query()->where('title', 'Buyer onboarding')->firstOrFail();

        $this->assertSame(CompanyType::PvtLtd, $form->company_type);
        $this->assertSame([
            'growth_plans' => 'Growth plans',
            'retirement' => 'Retirement',
        ], $form->schemaFields()[1]['options']);
    }
}
