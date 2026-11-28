<?php

namespace App\Features\Payments\Models;

use Illuminate\Database\Eloquent\Model;

class PaymentGatewaySetting extends Model
{
    protected $fillable = [
        'gateway',
        'key_id',
        'key_secret',
        'environment',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'key_secret' => 'encrypted',
            'is_active' => 'boolean',
        ];
    }
}
