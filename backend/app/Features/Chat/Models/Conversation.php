<?php

namespace App\Features\Chat\Models;

use App\Features\Auth\Models\User;
use App\Features\Listings\Models\Listing;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Conversation extends Model
{
    use HasUuids;

    protected $fillable = ['listing_id', 'buyer_id', 'seller_id', 'last_message_at'];

    protected function casts(): array
    {
        return ['last_message_at' => 'datetime'];
    }

    public function listing(): BelongsTo
    {
        return $this->belongsTo(Listing::class);
    }

    public function buyer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'buyer_id');
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(ChatMessage::class);
    }

    public function scopeWithLastMessage(Builder $query): Builder
    {
        return $query->addSelect([
            'last_message_body' => ChatMessage::query()
                ->select('body')
                ->whereColumn('chat_messages.conversation_id', 'conversations.id')
                ->orderByDesc('chat_messages.created_at')
                ->orderByDesc('chat_messages.id')
                ->limit(1),
        ]);
    }
}
