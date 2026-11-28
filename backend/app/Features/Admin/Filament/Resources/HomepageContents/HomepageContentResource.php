<?php

namespace App\Features\Admin\Filament\Resources\HomepageContents;

use App\Features\Admin\Filament\Resources\HomepageContents\Pages\CreateHomepageContent;
use App\Features\Admin\Filament\Resources\HomepageContents\Pages\EditHomepageContent;
use App\Features\Admin\Filament\Resources\HomepageContents\Pages\ListHomepageContents;
use App\Features\Admin\Filament\Resources\HomepageContents\Schemas\HomepageContentForm;
use App\Features\Admin\Filament\Resources\HomepageContents\Tables\HomepageContentsTable;
use App\Features\Auth\Models\User;
use App\Features\Homepage\Models\HomepageContent;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class HomepageContentResource extends Resource
{
    protected static ?string $model = HomepageContent::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedPhoto;

    protected static ?string $navigationLabel = 'Homepage';

    protected static ?string $modelLabel = 'Homepage content';

    protected static ?string $pluralModelLabel = 'Homepage content';

    protected static ?int $navigationSort = 1;

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()
            ->where('page_key', HomepageContent::PAGE_KEY);
    }

    public static function canViewAny(): bool
    {
        $user = auth()->user();

        return $user instanceof User && $user->isAdmin();
    }

    public static function canCreate(): bool
    {
        return ! HomepageContent::query()
            ->where('page_key', HomepageContent::PAGE_KEY)
            ->exists();
    }

    public static function canDelete(Model $record): bool
    {
        return false;
    }

    public static function form(Schema $schema): Schema
    {
        return HomepageContentForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return HomepageContentsTable::configure($table);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListHomepageContents::route('/'),
            'create' => CreateHomepageContent::route('/create'),
            'edit' => EditHomepageContent::route('/{record}/edit'),
        ];
    }
}
