<?php

namespace App\Features\Chat\Http\Controllers\Api;

use App\Features\Chat\Http\Resources\ChatMessageResource;
use App\Features\Chat\Http\Resources\ConversationResource;
use App\Features\Chat\Models\Conversation;
use App\Features\Listings\Models\Listing;
use App\Http\Controllers\Controller;
use App\Support\ApiResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ConversationController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $conversations = Conversation::query()
            ->withLastMessage()
            ->where(fn (Builder $query) => $query
                ->where('buyer_id', $user->id)
                ->orWhere('seller_id', $user->id))
            ->with(['listing.company', 'buyer', 'seller'])
            ->withCount([
                'messages as unread_count' => fn (Builder $query) => $query
                    ->where('sender_id', '!=', $user->id)
                    ->whereNull('read_at'),
            ])
            ->orderByDesc('last_message_at')
            ->orderByDesc('created_at')
            ->get();

        return ApiResponse::success(
            ConversationResource::collection($conversations),
            'Conversations retrieved successfully.',
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate(['listing_id' => ['required', 'uuid']]);
        $user = $request->user();
        $listing = Listing::query()
            ->visibleTo($user)
            ->whereKey($data['listing_id'])
            ->firstOrFail();

        if ($listing->seller_id === $user->id) {
            throw ValidationException::withMessages([
                'listing_id' => ['You cannot start a conversation about your own listing.'],
            ]);
        }

        $conversation = Conversation::query()
            ->withLastMessage()
            ->firstOrCreate(
                ['listing_id' => $listing->id, 'buyer_id' => $user->id],
                ['seller_id' => $listing->seller_id],
            );

        $conversation->load(['listing.company', 'buyer', 'seller'])
            ->loadCount([
                'messages as unread_count' => fn (Builder $query) => $query
                    ->where('sender_id', '!=', $user->id)
                    ->whereNull('read_at'),
            ]);

        return ApiResponse::success(
            new ConversationResource($conversation),
            'Conversation ready.',
            $conversation->wasRecentlyCreated ? 201 : 200,
        );
    }

    public function messages(Request $request, Conversation $conversation)
    {
        $this->authorizeParticipant($request, $conversation);

        $conversation->messages()
            ->where('sender_id', '!=', $request->user()->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        $messages = $conversation->messages()
            ->orderBy('created_at')
            ->orderBy('id')
            ->get();

        return ApiResponse::success(
            ChatMessageResource::collection($messages),
            'Messages retrieved successfully.',
        );
    }

    public function sendMessage(Request $request, Conversation $conversation)
    {
        $this->authorizeParticipant($request, $conversation);
        $data = $request->validate(['body' => ['required', 'string', 'max:5000']]);
        $body = trim($data['body']);

        if ($body === '') {
            throw ValidationException::withMessages([
                'body' => ['Write a message before sending.'],
            ]);
        }

        $message = $conversation->messages()->create([
            'sender_id' => $request->user()->id,
            'body' => $body,
        ]);
        $conversation->update(['last_message_at' => $message->created_at]);

        return ApiResponse::success(
            new ChatMessageResource($message),
            'Message sent.',
            201,
        );
    }

    private function authorizeParticipant(Request $request, Conversation $conversation): void
    {
        abort_unless(
            $conversation->buyer_id === $request->user()->id
                || $conversation->seller_id === $request->user()->id,
            403,
        );
    }
}
