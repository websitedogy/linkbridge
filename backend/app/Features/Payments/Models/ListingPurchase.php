<?php

namespace App\Features\Payments\Models;

use App\Features\Auth\Models\User;
use App\Features\Listings\Models\Listing;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ListingPurchase extends Model
{
    use HasUuids;

    protected $fillable = [
        'buyer_id',
        'listing_id',
        'razorpay_order_id',
        'razorpay_payment_id',
        'amount_minor',
        'total_amount_minor',
        'percentage',
        'currency',
        'status',
        'expires_at',
        'verified_at',
    ];

    protected function casts(): array
    {
        return [
            'amount_minor' => 'integer',
            'total_amount_minor' => 'integer',
            'percentage' => 'decimal:2',
            'expires_at' => 'datetime',
            'verified_at' => 'datetime',
        ];
    }

    public function buyer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'buyer_id');
    }

    public function listing(): BelongsTo
    {
        return $this->belongsTo(Listing::class);
    }
}
