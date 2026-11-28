<?php

namespace App\Features\Admin\Filament\Widgets;

use App\Features\Registry\Filament\Resources\CompanySetupForms\CompanySetupFormResource;
use App\Features\Registry\Filament\Resources\RegistrySubmissions\RegistrySubmissionResource;
use App\Features\Registry\Models\CompanySetupForm;
use App\Features\Registry\Models\RegistrySubmission;
use Filament\Widgets\StatsOverviewWidget as BaseWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class AdminOverviewWidget extends BaseWidget
{
    protected static bool $isLazy = false;

    protected ?string $heading = 'Admin overview';

    protected function getStats(): array
    {
        return [
            Stat::make(
                'Registered CIN Users',
                RegistrySubmission::query()->distinct()->count('user_id'),
            )
                ->description('Users who submitted CIN details')
                ->color('primary')
                ->url(RegistrySubmissionResource::getUrl()),
            Stat::make(
                'Setup Forms',
                CompanySetupForm::query()->count(),
            )
                ->description('Seller setup forms configured')
                ->color('success')
                ->url(CompanySetupFormResource::getUrl()),
        ];
    }
}
