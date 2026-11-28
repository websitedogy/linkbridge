<?php

namespace App\Features\Admin\Filament\Resources\Listings;

use App\Features\Auth\Models\User;
use App\Features\Listings\Enums\ListingStatus;
use App\Features\Listings\Models\Listing;
use BackedEnum;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class ListingResource extends Resource
{
    public static function shouldRegisterNavigation(): bool
    {
        return false;
    }

    protected static ?string $model = Listing::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedDocumentText;

    protected static ?string $navigationLabel = 'Featured Listings';

    protected static ?string $modelLabel = 'Listing';

    protected static ?string $pluralModelLabel = 'Listings';

    protected static ?int $navigationSort = 1;

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()
            ->with('company')
            ->where('status', ListingStatus::Published);
    }

    public static function canViewAny(): bool
    {
        return self::admin() !== null;
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function canDelete(Model $record): bool
    {
        return false;
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Dashboard placement')
                ->schema([
                    Toggle::make('is_featured')
                        ->label('Show on dashboard')
                        ->helperText('Featured listings appear in the website dashboard section.'),
                ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('company.public_name')
                    ->label('Company')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('title')
                    ->searchable()
                    ->limit(60),
                TextColumn::make('published_at')
                    ->label('Published')
                    ->dateTime()
                    ->sortable(),
                ToggleColumn::make('is_featured')
                    ->label('Show on dashboard')
                    ->disabled(fn (Listing $record): bool => self::admin() === null
                        || $record->status !== ListingStatus::Published),
            ])
            ->defaultSort('published_at', 'desc');
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListListings::route('/'),
        ];
    }

    private static function admin(): ?User
    {
        $user = auth()->user();

        return $user instanceof User && $user->isAdmin() ? $user : null;
    }
}
