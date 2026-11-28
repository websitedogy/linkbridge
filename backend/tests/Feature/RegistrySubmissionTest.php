<?php

namespace Tests\Feature;

use App\Features\Auth\Enums\UserStatus;
use App\Features\Auth\Models\User;
use App\Features\Companies\Enums\CompanyType;
use App\Features\Directory\Models\Category;
use App\Features\Directory\Models\Industry;
use App\Features\Registry\Enums\RegistrySubmissionStatus;
use App\Features\Registry\Models\CompanySetupForm;
use App\Features\Registry\Models\CompanySetupSubmission;
use App\Features\Registry\Models\RegistrySubmission;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\CompanySetupFormSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class RegistrySubmissionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    public function test_guest_cannot_submit_registry_cin(): void
    {
        $this->postJson('/api/v1/registry-submissions', $this->payload())
            ->assertStatus(401);
    }

    public function test_authenticated_user_submits_pending_company_and_sees_it_on_sell_list(): void
    {
        $user = $this->register('seller-cin@example.com');

        $created = $this->withToken($user['token'])
            ->postJson('/api/v1/registry-submissions', $this->payload([
                'cin' => null,
            ]))
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.company_name', 'Harborline Components Private Limited')
            ->assertJsonPath('data.status', 'PENDING')
            ->assertJsonPath('data.submitted_by.email', 'seller-cin@example.com');

        $this->assertDatabaseHas('registry_submissions', [
            'id' => $created->json('data.id'),
            'company_name' => 'Harborline Components Private Limited',
            'status' => RegistrySubmissionStatus::Pending->value,
            'cin' => null,
        ]);

        $this->withToken($user['token'])
            ->getJson('/api/v1/registry-submissions')
            ->assertOk()
            ->assertJsonPath('data.0.company_name', 'Harborline Components Private Limited')
            ->assertJsonPath('data.0.status', 'PENDING');
    }

    public function test_user_only_sees_their_own_submissions(): void
    {
        $owner = $this->register('owner-cin@example.com');
        $other = $this->register('other-cin@example.com');

        RegistrySubmission::factory()->create([
            'user_id' => $other['user']['id'],
            'company_name' => 'Other Company',
        ]);

        $this->withToken($owner['token'])
            ->postJson('/api/v1/registry-submissions', $this->payload())
            ->assertCreated();

        $list = $this->withToken($owner['token'])
            ->getJson('/api/v1/registry-submissions')
            ->assertOk()
            ->json('data');

        $this->assertCount(1, $list);
        $this->assertSame('Harborline Components Private Limited', $list[0]['company_name']);
    }

    public function test_registry_list_includes_the_latest_setup_submission(): void
    {
        $this->seed(CompanySetupFormSeeder::class);
        $seller = $this->register('latest-setup@example.com');
        $registry = RegistrySubmission::factory()->create([
            'user_id' => $seller['user']['id'],
            'company_type' => CompanyType::Llp,
        ]);
        $form = CompanySetupForm::query()
            ->where('slug', 'llp-company-listing-setup')
            ->firstOrFail();

        $older = new CompanySetupSubmission([
            'registry_submission_id' => $registry->id,
            'user_id' => $seller['user']['id'],
            'form_id' => $form->id,
            'answers' => [],
            'status' => 'rejected',
        ]);
        $older->created_at = now()->subMinute();
        $older->save();

        $latest = new CompanySetupSubmission([
            'registry_submission_id' => $registry->id,
            'user_id' => $seller['user']['id'],
            'form_id' => $form->id,
            'answers' => [],
            'status' => 'pending',
        ]);
        $latest->save();

        $this->withToken($seller['token'])
            ->getJson('/api/v1/registry-submissions')
            ->assertOk()
            ->assertJsonPath('data.0.setup_submission.id', $latest->id)
            ->assertJsonPath('data.0.setup_submission.status', 'PENDING');
    }

    public function test_invalid_cin_is_rejected_and_valid_cin_is_stored(): void
    {
        $user = $this->register('cin-check@example.com');

        $this->withToken($user['token'])
            ->postJson('/api/v1/registry-submissions', $this->payload([
                'cin' => 'ABC',
            ]))
            ->assertStatus(422);

        $this->withToken($user['token'])
            ->postJson('/api/v1/registry-submissions', $this->payload([
                'cin' => 'u72900tg2018ptc123456',
            ]))
            ->assertCreated()
            ->assertJsonPath('data.cin', 'U72900TG2018PTC123456');
    }

    public function test_admin_sees_who_submitted_the_details(): void
    {
        $user = $this->register('from-user@example.com');
        $this->withToken($user['token'])
            ->postJson('/api/v1/registry-submissions', $this->payload())
            ->assertCreated();

        $admin = User::factory()->admin()->create();

        $this->withToken($user['token'])
            ->getJson('/api/v1/admin/registry-submissions')
            ->assertStatus(403);

        $this->withToken($admin->createToken('api')->plainTextToken)
            ->getJson('/api/v1/admin/registry-submissions')
            ->assertOk()
            ->assertJsonPath('data.0.company_name', 'Harborline Components Private Limited')
            ->assertJsonPath('data.0.submitted_by.name', 'Demo User')
            ->assertJsonPath('data.0.submitted_by.email', 'from-user@example.com')
            ->assertJsonPath('data.0.status', 'PENDING');
    }

    public function test_registry_and_setup_reviews_publish_the_listing_only_after_both_approvals(): void
    {
        $this->seed([CatalogSeeder::class, CompanySetupFormSeeder::class]);
        Storage::fake('public');
        Storage::fake('local');
        $seller = $this->register('workflow-seller@example.com');
        $registry = $this->withToken($seller['token'])
            ->postJson('/api/v1/registry-submissions', $this->payload([
                'company_type' => CompanyType::Llp->value,
            ]))
            ->assertCreated()
            ->assertJsonPath('data.status', 'PENDING');
        $registryId = $registry->json('data.id');

        $this->withToken($seller['token'])
            ->getJson("/api/v1/registry-submissions/{$registryId}/setup-form")
            ->assertStatus(409);

        $admin = User::factory()->admin()->create();
        $adminToken = $admin->createToken('api')->plainTextToken;
        $this->withToken($adminToken)
            ->patchJson("/api/v1/admin/registry-submissions/{$registryId}", [
                'status' => 'approved',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'APPROVED');

        $form = $this->withToken($seller['token'])
            ->getJson("/api/v1/registry-submissions/{$registryId}/setup-form")
            ->assertOk()
            ->json('data');
        $industry = Industry::query()->where('slug', 'technology')->firstOrFail();
        $category = Category::query()->where('industry_id', $industry->id)->firstOrFail();
        $answers = [
            'listing_title' => 'Harborline Components for sale',
            'category_id' => $category->id,
            'asking_price' => 2500000000,
            'short_description' => 'Established business with recurring customers.',
            'website' => 'https://harborline.example',
            'annual_turnover' => 9000000,
        ];

        $setup = $this->withToken($seller['token'])
            ->withHeader('Accept', 'application/json')
            ->post("/api/v1/registry-submissions/{$registryId}/setup-submissions", [
                'form_id' => $form['id'],
                'answers' => json_encode($answers),
                'files' => [
                    'certificate_of_incorporation' => UploadedFile::fake()->create('incorporation.pdf', 20, 'application/pdf'),
                ],
            ])
            ->assertCreated()
            ->assertJsonPath('data.status', 'PENDING');
        $setupId = $setup->json('data.id');

        $this->getJson('/api/v1/listings')
            ->assertOk()
            ->assertJsonPath('meta.total', 0);

        $this->withToken($adminToken)
            ->patchJson("/api/v1/admin/company-setup-submissions/{$setupId}", [
                'status' => 'approved',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'APPROVED');

        $this->assertCount(1, Storage::disk('local')->allFiles("company-setups/{$setupId}"));

        $listingSlug = $this->withToken($seller['token'])
            ->getJson('/api/v1/registry-submissions')
            ->assertOk()
            ->assertJsonPath('data.0.setup_submission.status', 'APPROVED')
            ->json('data.0.setup_submission.listing_slug');

        $this->getJson('/api/v1/listings')
            ->assertOk()
            ->assertJsonPath('meta.total', 1);
        $this->getJson('/api/v1/listings?company_type=llp')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.company.company_type', CompanyType::Llp->value);
        $this->getJson('/api/v1/listings?company_type=pvt-ltd')
            ->assertOk()
            ->assertJsonPath('meta.total', 0);
        $publicListing = $this->flushHeaders()->getJson("/api/v1/listings/{$listingSlug}")
            ->assertOk()
            ->assertJsonPath('data.custom_details.0.label', 'Website URL')
            ->assertJsonPath('data.custom_details.0.value', 'https://harborline.example')
            ->assertJsonPath('data.asking_price', 250000000000)
            ->assertJsonCount(0, 'data.media')
            ->assertJsonMissingPath('data.company.company_name');
        $this->assertNotContains(
            'certificate_of_incorporation',
            array_column($publicListing->json('data.custom_details'), 'key'),
        );
        $this->assertDatabaseMissing('listing_media', [
            'listing_id' => $publicListing->json('data.id'),
        ]);
    }

    public function test_setup_form_selection_is_scoped_to_company_type(): void
    {
        $this->seed(CompanySetupFormSeeder::class);
        $seller = $this->register('company-type-setup@example.com');
        $llpForm = CompanySetupForm::query()
            ->where('company_type', CompanyType::Llp->value)
            ->firstOrFail();
        $pvtLtdForm = CompanySetupForm::query()->create([
            'title' => 'Pvt Ltd setup',
            'slug' => 'pvt-ltd-company-setup',
            'company_type' => CompanyType::PvtLtd,
            'fields' => CompanySetupForm::defaultListingFields(),
            'is_active' => true,
        ]);
        $replacementLlpForm = CompanySetupForm::query()->create([
            'title' => 'LLP setup v2',
            'slug' => 'llp-company-setup-v2',
            'company_type' => CompanyType::Llp,
            'fields' => CompanySetupForm::defaultListingFields(),
            'is_active' => true,
        ]);

        $this->assertFalse($llpForm->fresh()->is_active);
        $this->assertTrue($pvtLtdForm->fresh()->is_active);

        $llpSubmission = RegistrySubmission::factory()->create([
            'user_id' => $seller['user']['id'],
            'company_type' => CompanyType::Llp,
            'status' => RegistrySubmissionStatus::Approved,
        ]);
        $pvtLtdSubmission = RegistrySubmission::factory()->create([
            'user_id' => $seller['user']['id'],
            'company_type' => CompanyType::PvtLtd,
            'status' => RegistrySubmissionStatus::Approved,
        ]);
        $opcSubmission = RegistrySubmission::factory()->create([
            'user_id' => $seller['user']['id'],
            'company_type' => CompanyType::Opc,
            'status' => RegistrySubmissionStatus::Approved,
        ]);

        $this->withToken($seller['token'])
            ->getJson("/api/v1/registry-submissions/{$llpSubmission->id}/setup-form")
            ->assertOk()
            ->assertJsonPath('data.id', $replacementLlpForm->id)
            ->assertJsonPath('data.company_type', CompanyType::Llp->value);
        $this->withToken($seller['token'])
            ->getJson("/api/v1/registry-submissions/{$pvtLtdSubmission->id}/setup-form")
            ->assertOk()
            ->assertJsonPath('data.id', $pvtLtdForm->id);
        $this->withToken($seller['token'])
            ->getJson("/api/v1/registry-submissions/{$opcSubmission->id}/setup-form")
            ->assertNotFound();

        $this->withToken($seller['token'])
            ->postJson("/api/v1/registry-submissions/{$pvtLtdSubmission->id}/setup-submissions", [
                'form_id' => $replacementLlpForm->id,
                'answers' => [],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('form_id');
    }

    public function test_setup_submission_rejects_unknown_fields_and_invalid_category_industry_pair(): void
    {
        $this->seed([CatalogSeeder::class, CompanySetupFormSeeder::class]);
        $seller = $this->register('invalid-setup@example.com');
        $registryId = $this->withToken($seller['token'])
            ->postJson('/api/v1/registry-submissions', $this->payload([
                'company_type' => CompanyType::Llp->value,
            ]))
            ->assertCreated()
            ->json('data.id');
        $admin = User::factory()->admin()->create();
        $this->withToken($admin->createToken('api')->plainTextToken)
            ->patchJson("/api/v1/admin/registry-submissions/{$registryId}", [
                'status' => 'approved',
            ])
            ->assertOk();
        $formId = $this->withToken($seller['token'])
            ->getJson("/api/v1/registry-submissions/{$registryId}/setup-form")
            ->assertOk()
            ->json('data.id');
        $industry = Industry::query()->where('slug', 'technology')->firstOrFail();
        $category = Category::query()->where('industry_id', '<>', $industry->id)->firstOrFail();

        $this->withToken($seller['token'])
            ->postJson("/api/v1/registry-submissions/{$registryId}/setup-submissions", [
                'form_id' => $formId,
                'answers' => [
                    'listing_title' => 'Invalid listing',
                    'industry_id' => $industry->id,
                    'category_id' => $category->id,
                    'business_type' => 'share_sale',
                    'asking_price' => 100000,
                    'short_description' => 'Description',
                    'description' => 'Details',
                    'unexpected' => 'not part of form',
                ],
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('answers');
    }

    public function test_setup_documents_can_only_be_downloaded_by_admin_staff(): void
    {
        $this->seed(CompanySetupFormSeeder::class);
        Storage::fake('local');
        $owner = User::factory()->create();
        $registry = RegistrySubmission::factory()->create([
            'user_id' => $owner->id,
            'company_type' => CompanyType::Llp,
        ]);
        $form = CompanySetupForm::query()
            ->where('slug', 'llp-company-listing-setup')
            ->firstOrFail();
        $path = 'company-setups/private-proof.pdf';
        Storage::disk('local')->put($path, 'private document');
        $submission = CompanySetupSubmission::query()->create([
            'registry_submission_id' => $registry->id,
            'user_id' => $owner->id,
            'form_id' => $form->id,
            'answers' => [
                'id_proof' => [[
                    'path' => $path,
                    'name' => 'proof.pdf',
                    'mime_type' => 'application/pdf',
                    'size' => 16,
                    'disk' => 'local',
                ]],
            ],
        ]);
        $downloadUrl = route('admin.company-setup-submissions.documents.download', [
            'submission' => $submission->id,
            'fieldKey' => 'id_proof',
            'fileIndex' => 0,
        ]);

        $guardSessionKey = Auth::guard('web')->getName();
        $this->get($downloadUrl)->assertRedirect('/');
        $this->withSession([$guardSessionKey => $owner->id])
            ->get($downloadUrl)
            ->assertForbidden();

        $admin = User::factory()->admin()->create();
        $this->assertTrue($admin->isAdmin());
        $this->assertSame(UserStatus::Active, $admin->status);
        $this->assertTrue(Storage::disk('local')->exists($path));
        $this->withSession([$guardSessionKey => $admin->id])
            ->get("/admin/company-setup-submissions/{$submission->id}")
            ->assertOk()
            ->assertSee('Uploaded documents')
            ->assertSee('proof.pdf');
        $download = $this->withSession([$guardSessionKey => $admin->id])
            ->get($downloadUrl);
        $download->assertOk()->assertDownload('proof.pdf');
    }

    public function test_company_type_must_be_known(): void
    {
        $user = $this->register('type-check@example.com');

        $this->withToken($user['token'])
            ->postJson('/api/v1/registry-submissions', $this->payload([
                'company_type' => 'unknown',
            ]))
            ->assertStatus(422);
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return array_merge([
            'company_type' => CompanyType::PvtLtd->value,
            'company_name' => 'Harborline Components Private Limited',
            'cin' => 'U72900TG2018PTC123456',
            'director_contact' => '9876543210',
            'director_email' => 'director@example.com',
            'location' => 'Hyderabad, Telangana, India',
            'latitude' => 17.385044,
            'longitude' => 78.486671,
        ], $overrides);
    }

    /**
     * @return array{token: string, user: array<string, mixed>}
     */
    private function register(string $email): array
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Demo User',
            'email' => $email,
            'mobile' => '9'.str_pad((string) (abs(crc32($email)) % 1_000_000_000), 9, '0', STR_PAD_LEFT),
        ])->assertCreated();

        $verified = $this->postJson('/api/v1/auth/verify-otp', [
            'email' => $email,
            'otp' => $response->json('data.otp'),
        ])->assertOk();

        return [
            'token' => $verified->json('data.token'),
            'user' => $verified->json('data.user'),
        ];
    }
}
