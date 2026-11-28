<?php

namespace App\Features\Registry\Filament\Resources\CompanySetupForms;

use App\Features\Companies\Enums\CompanyType;
use App\Features\Registry\Filament\Resources\CompanySetupForms\Pages\CreateCompanySetupForm;
use App\Features\Registry\Filament\Resources\CompanySetupForms\Pages\EditCompanySetupForm;
use App\Features\Registry\Filament\Resources\CompanySetupForms\Pages\ListCompanySetupForms;
use App\Features\Registry\Models\CompanySetupForm;
use BackedEnum;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Model;

class CompanySetupFormResource extends Resource
{
    protected static ?string $model = CompanySetupForm::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedDocumentText;

    protected static ?string $navigationLabel = 'Setup Form';

    protected static ?string $modelLabel = 'Setup form';

    protected static ?string $pluralModelLabel = 'Setup forms';

    protected static ?int $navigationSort = 2;

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Form details')
                ->columns(2)
                ->schema([
                    TextInput::make('title')->required()->maxLength(120),
                    TextInput::make('slug')->required()->alphaDash()->unique(ignoreRecord: true)->maxLength(160),
                    Select::make('company_type')
                        ->label('Company type')
                        ->options(collect(CompanyType::cases())->mapWithKeys(
                            fn (CompanyType $type): array => [$type->value => $type->label()],
                        )->all())
                        ->required(),
                    Textarea::make('description')->columnSpanFull()->maxLength(2000),
                    Toggle::make('is_active')
                        ->label('Make this the active seller setup form')
                        ->helperText('Only one form per company type can be active.'),
                ]),
            Section::make('Questions')
                ->description('Add and reorder questions. Image fields accept JPG, PNG, and WebP. Document fields accept PDF, office documents, and images.')
                ->schema([
                    Repeater::make('fields')
                        ->label('Form questions')
                        ->defaultItems(1)
                        ->minItems(1)
                        ->reorderable()
                        ->collapsible()
                        ->columns(2)
                        ->schema([
                            TextInput::make('label')->required()->maxLength(120),
                            TextInput::make('key')
                                ->required()
                                ->regex('/^[a-z][a-z0-9_]{0,62}$/')
                                ->helperText('Unique key, for example: asking_price'),
                            Select::make('type')
                                ->required()
                                ->options([
                                    'text' => 'Short answer',
                                    'textarea' => 'Paragraph',
                                    'number' => 'Number',
                                    'email' => 'Email',
                                    'url' => 'Website',
                                    'date' => 'Date',
                                    'select' => 'Dropdown',
                                    'radio' => 'Multiple choice',
                                    'checkboxes' => 'Checkboxes',
                                    'industry' => 'Industry selector',
                                    'category' => 'Category selector',
                                    'business_type' => 'Type of sale selector',
                                    'image' => 'Single image upload',
                                    'images' => 'Multiple image upload',
                                    'file' => 'Single document upload',
                                    'files' => 'Multiple document upload',
                                ]),
                            TextInput::make('section')
                                ->label('Section heading')
                                ->maxLength(120)
                                ->helperText('Optional heading shown before this question on mobile and web.')
                                ->columnSpanFull(),
                            Textarea::make('options')
                                ->label('Choices')
                                ->helperText('One choice per line. Use value|Label to customize the saved value.')
                                ->columnSpanFull(),
                            Toggle::make('required')->default(false),
                            Toggle::make('visible_to_buyers')
                                ->label('Show answer on published listing')
                                ->default(true),
                        ]),
                ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('title')->searchable()->sortable(),
                TextColumn::make('slug')->copyable(),
                TextColumn::make('company_type')
                    ->label('Company type')
                    ->formatStateUsing(fn (CompanyType|string|null $state): string => $state instanceof CompanyType
                        ? $state->label()
                        : (CompanyType::tryFrom((string) $state)?->label() ?? \Illuminate\Support\Str::headline(str_replace('-', ' ', (string) $state)))),
                TextColumn::make('fields')
                    ->label('Questions')
                    ->state(fn (CompanySetupForm $record): int => count($record->fields ?? [])),
                TextColumn::make('is_active')
                    ->label('Active')
                    ->badge()
                    ->formatStateUsing(fn (bool $state): string => $state ? 'Active' : 'Inactive')
                    ->color(fn (bool $state): string => $state ? 'success' : 'gray'),
                TextColumn::make('updated_at')->dateTime()->sortable(),
            ])
            ->defaultSort('updated_at', 'desc')
            ->recordActions([
                EditAction::make(),
            ]);
    }

    public static function canDelete(Model $record): bool
    {
        return ! $record->is_active && ! $record->submissions()->exists();
    }

    public static function canEdit(Model $record): bool
    {
        return ! $record->submissions()->exists();
    }

    public static function getPages(): array
    {
        return [
            'index' => ListCompanySetupForms::route('/'),
            'create' => CreateCompanySetupForm::route('/create'),
            'edit' => EditCompanySetupForm::route('/{record}/edit'),
        ];
    }
}
