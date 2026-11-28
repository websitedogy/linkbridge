<?php

namespace App\Features\Chat\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ChatMessageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'body' => $this->body,
            'created_at' => $this->created_at,
            'read_at' => $this->read_at,
            'is_mine' => $this->sender_id === $request->user()?->id,
        ];
    }
}
