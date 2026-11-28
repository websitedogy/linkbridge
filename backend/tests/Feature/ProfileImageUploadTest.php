<?php

namespace Tests\Feature;

use App\Features\Auth\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProfileImageUploadTest extends TestCase
{
    use RefreshDatabase;

    public function test_member_can_upload_a_profile_image(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $response = $this->withToken($token)
            ->withHeader('Accept', 'application/json')
            ->post('/api/v1/auth/profile', [
                '_method' => 'PUT',
                'name' => $user->name,
                'email' => $user->email,
                'profile_image' => UploadedFile::fake()->image('avatar.png'),
            ])
            ->assertOk();

        $path = $response->json('data.profile.profile_image');

        $this->assertIsString($path);
        $this->assertStringStartsWith('profile-images/'.$user->id.'/', $path);
        Storage::disk('public')->assertExists($path);
        $this->assertSame(
            Storage::disk('public')->url($path),
            $response->json('data.profile.profile_image_url'),
        );
    }

    public function test_profile_image_rejects_non_image_files(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $this->withToken($token)
            ->withHeader('Accept', 'application/json')
            ->post('/api/v1/auth/profile', [
                '_method' => 'PUT',
                'name' => $user->name,
                'email' => $user->email,
                'profile_image' => UploadedFile::fake()->create('avatar.svg', 10, 'image/svg+xml'),
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('profile_image');
    }
}
