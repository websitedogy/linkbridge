<?php

namespace Tests\Feature;

use App\Features\Directory\Models\Category;
use App\Features\Directory\Models\Industry;
use App\Features\Directory\Models\Location;
use App\Features\Listings\Enums\ListingStatus;
use App\Features\Listings\Models\Listing;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ChatConversationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RoleSeeder::class, CatalogSeeder::class]);
    }

    public function test_buyer_and_seller_can_exchange_messages_only_in_their_listing_conversation(): void
    {
        $seller = $this->register('seller-chat@example.com', 'Seller');
        $buyer = $this->register('buyer-chat@example.com', 'Buyer');
        $outsider = $this->register('outsider-chat@example.com', 'Outsider');
        $listingId = $this->publishedListing($seller['token']);

        $this->flushHeaders()->getJson('/api/v1/conversations')->assertUnauthorized();

        $created = $this->withToken($buyer['token'])
            ->postJson('/api/v1/conversations', ['listing_id' => $listingId])
            ->assertCreated()
            ->assertJsonPath('data.other_user.name', 'Seller')
            ->assertJsonPath('data.unread_count', 0);
        $conversationId = $created->json('data.id');

        $this->withToken($buyer['token'])
            ->postJson('/api/v1/conversations', ['listing_id' => $listingId])
            ->assertOk()
            ->assertJsonPath('data.id', $conversationId);

        $this->withToken($buyer['token'])
            ->postJson("/api/v1/conversations/{$conversationId}/messages", [
                'body' => '  I would like to learn more.  ',
            ])
            ->assertCreated()
            ->assertJsonPath('data.body', 'I would like to learn more.')
            ->assertJsonPath('data.is_mine', true);

        $this->withToken($seller['token'])
            ->getJson('/api/v1/conversations')
            ->assertOk()
            ->assertJsonPath('data.0.other_user.name', 'Buyer')
            ->assertJsonPath('data.0.last_message', 'I would like to learn more.')
            ->assertJsonPath('data.0.unread_count', 1);

        $this->withToken($seller['token'])
            ->getJson("/api/v1/conversations/{$conversationId}/messages")
            ->assertOk()
            ->assertJsonPath('data.0.body', 'I would like to learn more.')
            ->assertJsonPath('data.0.is_mine', false)
            ->assertJsonPath('data.0.read_at', fn ($value) => $value !== null);

        $this->withToken($seller['token'])
            ->postJson("/api/v1/conversations/{$conversationId}/messages", [
                'body' => 'Please share your questions.',
            ])
            ->assertCreated()
            ->assertJsonPath('data.is_mine', true);

        $this->withToken($outsider['token'])
            ->getJson("/api/v1/conversations/{$conversationId}/messages")
            ->assertForbidden();

        $this->withToken($seller['token'])
            ->postJson('/api/v1/conversations', ['listing_id' => $listingId])
            ->assertUnprocessable();
    }

    private function register(string $email, string $name): array
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => $name,
            'email' => $email,
            'mobile' => $this->mobileFor($email),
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

    private function publishedListing(string $sellerToken): string
    {
        $company = $this->withToken($sellerToken)
            ->postJson('/api/v1/seller/companies', [
                'company_name' => 'Chat Example Private Limited',
                'public_name' => 'Chat Example Company',
                'industry_id' => Industry::query()->where('slug', 'technology')->value('id'),
                'category_id' => Category::query()->where('slug', 'software')->value('id'),
                'location_id' => Location::query()->where('slug', 'hyderabad')->value('id'),
                'business_type' => 'share_sale',
                'employee_count' => 25,
                'description' => 'Fictional listing for messaging tests.',
            ])->assertCreated();

        $listing = $this->withToken($sellerToken)
            ->postJson('/api/v1/seller/listings', [
                'company_id' => $company->json('data.id'),
                'title' => 'Chat example listing',
                'short_description' => 'A fictional company offered for sale.',
                'asking_price' => 2500000000,
            ])->assertCreated();

        $listingId = $listing->json('data.id');
        Listing::query()->whereKey($listingId)->update([
            'status' => ListingStatus::Published,
            'published_at' => now(),
        ]);

        return $listingId;
    }

    private function mobileFor(string $email): string
    {
        return '9'.str_pad((string) (abs(crc32($email)) % 1_000_000_000), 9, '0', STR_PAD_LEFT);
    }
}
