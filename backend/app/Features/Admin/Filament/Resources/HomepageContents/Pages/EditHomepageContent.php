<?php

namespace App\Features\Admin\Filament\Resources\HomepageContents\Pages;

use App\Features\Admin\Filament\Resources\HomepageContents\HomepageContentResource;
use Filament\Resources\Pages\EditRecord;

class EditHomepageContent extends EditRecord
{
    protected static string $resource = HomepageContentResource::class;

    protected function getHeaderActions(): array
    {
        return [];
    }
}
