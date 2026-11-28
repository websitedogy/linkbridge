<?php

namespace Tests\Feature;

use App\Features\Admin\Filament\Resources\HomepageContents\Pages\EditHomepageContent;
use App\Features\Auth\Models\User;
use App\Features\Homepage\Models\HomepageContent;
use Database\Seeders\RoleSeeder;
use Filament\Facades\Filament;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;
use Tests\TestCase;

class HomepageContentTest extends TestCase
{
    use RefreshDatabase;

    public function test_published_homepage_content_is_returned_to_public_visitors(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('homepage/hero.jpg', 'image');

        HomepageContent::factory()->create([
            'title' => 'A published headline',
            'paragraph' => 'A published paragraph.',
            'title_font_size' => 64,
            'title_color' => '#123456',
            'paragraph_color' => '#654321',
            'hero_image' => 'homepage/hero.jpg',
            'is_published' => true,
        ]);

        $this->getJson('/api/v1/homepage')
            ->assertOk()
            ->assertJsonPath('data.title', 'A published headline')
            ->assertJsonPath('data.paragraph', 'A published paragraph.')
            ->assertJsonPath('data.title_font_size', 64)
            ->assertJsonPath('data.title_color', '#123456')
            ->assertJsonPath('data.paragraph_color', '#654321')
            ->assertJsonPath('data.image_url', Storage::disk('public')->url('homepage/hero.jpg'));
    }

    public function test_unpublished_homepage_content_is_hidden_from_public_visitors(): void
    {
        HomepageContent::factory()->create(['is_published' => false]);

        $this->getJson('/api/v1/homepage')
            ->assertOk()
            ->assertJsonPath('data', null);
    }

    public function test_admin_can_publish_homepage_content_from_the_editor(): void
    {
        $this->seed(RoleSeeder::class);
        $admin = User::factory()->admin()->create();
        $content = HomepageContent::factory()->create();
        Filament::setCurrentPanel('admin');

        Livewire::actingAs($admin)
            ->test(EditHomepageContent::class, ['record' => $content->getKey()])
            ->set('data.title', 'Updated homepage title')
            ->set('data.paragraph', 'Updated homepage paragraph.')
            ->set('data.title_font_size', 68)
            ->set('data.title_color', '#123456')
            ->set('data.paragraph_color', '#654321')
            ->set('data.is_published', true)
            ->call('save')
            ->assertHasNoErrors();

        $this->assertDatabaseHas('homepage_contents', [
            'id' => $content->getKey(),
            'title' => 'Updated homepage title',
            'title_font_size' => 68,
            'title_color' => '#123456',
            'paragraph_color' => '#654321',
            'is_published' => true,
        ]);
    }
}
