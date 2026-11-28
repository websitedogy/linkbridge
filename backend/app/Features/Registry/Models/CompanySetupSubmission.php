<?php

namespace App\Features\Registry\Models;

use App\Features\Auth\Models\User;
use App\Features\Listings\Models\Listing;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CompanySetupSubmission extends Model
{
    use HasUuids;

    protected $fillable = [
        'registry_submission_id',
        'user_id',
        'form_id',
        'listing_id',
        'answers',
        'status',
        'reviewed_by',
        'reviewed_at',
        'admin_note',
    ];

    protected function casts(): array
    {
        return [
            'answers' => 'array',
            'reviewed_at' => 'datetime',
        ];
    }

    public function registrySubmission(): BelongsTo
    {
        return $this->belongsTo(RegistrySubmission::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function form(): BelongsTo
    {
        return $this->belongsTo(CompanySetupForm::class, 'form_id');
    }

    public function listing(): BelongsTo
    {
        return $this->belongsTo(Listing::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
