<?php

namespace App\Features\Auth\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case SuperAdmin = 'super_admin';

    public function isStaff(): bool
    {
        return $this === self::Admin || $this === self::SuperAdmin;
    }

}
