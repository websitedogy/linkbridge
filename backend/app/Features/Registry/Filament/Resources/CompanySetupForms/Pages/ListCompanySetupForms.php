<?php

namespace App\Features\Registry\Filament\Resources\CompanySetupForms\Pages;

use App\Features\Registry\Filament\Resources\CompanySetupForms\CompanySetupFormResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListCompanySetupForms extends ListRecords
{
    protected static string $resource = CompanySetupFormResource::class;

    protected function getHeaderActions(): array
    {
        return [CreateAction::make()];
    }
}
