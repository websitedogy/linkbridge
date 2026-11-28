<?php

namespace App\Features\Admin\Filament\Resources\HomepageContents\Pages;

use App\Features\Admin\Filament\Resources\HomepageContents\HomepageContentResource;
use Filament\Resources\Pages\CreateRecord;

class CreateHomepageContent extends CreateRecord
{
    protected static string $resource = HomepageContentResource::class;
}
