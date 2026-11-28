<?php

namespace App\Features\Admin\Filament\Resources\Listings\Pages;

use App\Features\Admin\Filament\Resources\Listings\ListingResource;
use Filament\Resources\Pages\ListRecords;

class ListListings extends ListRecords
{
    protected static string $resource = ListingResource::class;
}
