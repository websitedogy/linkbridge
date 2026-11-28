<?php

namespace App\Features\Chat\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConversationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $otherUser = $request->user()?->id === $this->buyer_id
            ? $this->seller
            : $this->buyer;

        return [
            'id' => $this->id,
            'listing' => [
                'id' => $this->listing?->id,
                'title' => $this->listing?->company?->public_name ?: $this->listing?->title,
                'slug' => $this->listing?->slug,
            ],
            'other_user' => [
                'name' => $otherUser?->name ?? 'LinksBridge member',
            ],
            'last_message' => $this->getRawOriginal('last_message_body'),
            'last_message_at' => $this->last_message_at,
            'unread_count' => (int) ($this->unread_count ?? 0),
        ];
    }
}
