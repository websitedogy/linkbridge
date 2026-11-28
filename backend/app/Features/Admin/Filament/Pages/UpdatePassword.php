<?php

namespace App\Features\Admin\Filament\Pages;

use Filament\Auth\Pages\EditProfile;
use Filament\Schemas\Schema;

class UpdatePassword extends EditProfile
{
    protected static ?string $title = 'Update Password';

    public static function shouldRegisterNavigation(): bool
    {
        return false;
    }

    public function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                $this->getCurrentPasswordFormComponent(),
                $this->getPasswordFormComponent(),
                $this->getPasswordConfirmationFormComponent(),
            ]);
    }
}
