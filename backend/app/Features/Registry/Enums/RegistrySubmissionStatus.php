<?php

namespace App\Features\Registry\Enums;

enum RegistrySubmissionStatus: string
{
    case Pending = 'pending';
    case Approved = 'approved';
    case Rejected = 'rejected';

    // Kept for rows created before registry review was introduced.
    case Unverified = 'unverified';

    public function label(): string
    {
        return match ($this) {
            self::Pending, self::Unverified => 'Pending',
            self::Approved => 'Approved',
            self::Rejected => 'Rejected',
        };
    }
}
