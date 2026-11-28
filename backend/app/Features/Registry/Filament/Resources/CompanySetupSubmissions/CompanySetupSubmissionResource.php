<?php

namespace App\Features\Registry\Filament\Resources\CompanySetupSubmissions;

use App\Features\Admin\Services\CompanySetupSubmissionReviewService;
use App\Features\Auth\Models\User;
use App\Features\Registry\Filament\Resources\CompanySetupSubmissions\Pages\ListCompanySetupSubmissions;
use App\Features\Registry\Filament\Resources\CompanySetupSubmissions\Pages\ViewCompanySetupSubmission;
use App\Features\Registry\Models\CompanySetupSubmission;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\ViewAction;
use Filament\Forms\Components\Textarea;
use Filament\Infolists\Components\ImageEntry;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\HtmlString;

class CompanySetupSubmissionResource extends Resource
{
    protected static ?string $model = CompanySetupSubmission::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedClipboardDocumentCheck;

    protected static ?string $navigationLabel = 'Setup Reviews';

    protected static ?string $modelLabel = 'Setup submission';

    protected static ?string $pluralModelLabel = 'Setup submissions';

    protected static ?int $navigationSort = 4;

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->with(['registrySubmission', 'user', 'form', 'listing']);
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function canEdit(Model $record): bool
    {
        return false;
    }

    public static function canDelete(Model $record): bool
    {
        return false;
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Submission')
                ->columns(2)
                ->schema([
                    TextEntry::make('registrySubmission.company_name')->label('Company'),
                    TextEntry::make('user.name')->label('Submitted by'),
                    TextEntry::make('user.email')->label('Seller email'),
                    TextEntry::make('form.title')->label('Form'),
                    TextEntry::make('status')
                        ->badge()
                        ->formatStateUsing(fn (string $state): string => ucfirst($state)),
                    TextEntry::make('admin_note')->label('Review note')->placeholder('—'),
                    ImageEntry::make('uploaded_images')
                        ->label('Uploaded images')
                        ->getStateUsing(fn (CompanySetupSubmission $record): array => collect($record->form->schemaFields())
                            ->whereIn('type', ['image', 'images'])
                            ->flatMap(fn (array $field): array => $record->answers[$field['key']] ?? [])
                            ->pluck('path')
                            ->filter()
                            ->all())
                        ->disk(config('linksbridge.media_disk'))
                        ->imageHeight(160)
                        ->columnSpanFull(),
                    TextEntry::make('uploaded_documents')
                        ->label('Uploaded documents')
                        ->getStateUsing(function (CompanySetupSubmission $record): HtmlString {
                            $links = collect($record->form->schemaFields())
                                ->whereIn('type', ['file', 'files'])
                                ->flatMap(function (array $field) use ($record) {
                                    return collect($record->answers[$field['key']] ?? [])
                                        ->map(fn (array $file, int $index): string => '<a href="'.e(route('admin.company-setup-submissions.documents.download', [
                                            'submission' => $record->id,
                                            'fieldKey' => $field['key'],
                                            'fileIndex' => $index,
                                        ])).'" rel="noopener">'.e($file['name'] ?? 'Download document').'</a>');
                                })
                                ->implode('<br>');

                            return new HtmlString($links);
                        })
                        ->html()
                        ->columnSpanFull(),
                    TextEntry::make('answers')
                        ->label('Answers')
                        ->formatStateUsing(function (?array $state, CompanySetupSubmission $record): string {
                            $answers = $state ?? [];

                            return collect($record->form->schemaFields())
                                ->reject(fn (array $field): bool => in_array($field['type'], ['image', 'images', 'file', 'files'], true))
                                ->filter(fn (array $field): bool => filled($answers[$field['key']] ?? null))
                                ->map(function (array $field) use ($answers): string {
                                    $value = $answers[$field['key']];
                                    if (in_array($field['type'], ['select', 'radio'], true)) {
                                        $value = $field['options'][$value] ?? $value;
                                    } elseif ($field['type'] === 'checkboxes' && is_array($value)) {
                                        $value = array_map(fn ($item) => $field['options'][$item] ?? $item, $value);
                                    }

                                    return $field['label'].': '.(is_scalar($value) ? (string) $value : (json_encode($value) ?: ''));
                                })
                                ->implode("\n");
                        })
                        ->columnSpanFull(),
                ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('registrySubmission.company_name')->label('Company')->searchable(),
                TextColumn::make('user.name')->label('Seller')->searchable(),
                TextColumn::make('form.title')->label('Form'),
                TextColumn::make('status')
                    ->badge()
                    ->formatStateUsing(fn (string $state): string => ucfirst($state))
                    ->color(fn (string $state): string => match ($state) {
                        'approved' => 'success',
                        'rejected' => 'danger',
                        default => 'warning',
                    }),
                TextColumn::make('created_at')->label('Submitted')->dateTime()->sortable(),
            ])
            ->defaultSort('created_at', 'desc')
            ->recordActions([
                ViewAction::make(),
                Action::make('approve')
                    ->color('success')
                    ->requiresConfirmation()
                    ->visible(fn (CompanySetupSubmission $record): bool => $record->status === 'pending')
                    ->action(fn (CompanySetupSubmission $record) => app(CompanySetupSubmissionReviewService::class)
                        ->approve($record, self::admin())),
                Action::make('reject')
                    ->color('danger')
                    ->requiresConfirmation()
                    ->form([
                        Textarea::make('admin_note')->label('Reason')->required()->maxLength(2000),
                    ])
                    ->visible(fn (CompanySetupSubmission $record): bool => $record->status === 'pending')
                    ->action(fn (CompanySetupSubmission $record, array $data) => app(CompanySetupSubmissionReviewService::class)
                        ->reject($record, self::admin(), $data['admin_note'])),
            ]);
    }

    private static function admin(): User
    {
        $user = auth()->user();
        abort_unless($user instanceof User, 403);

        return $user;
    }

    public static function getPages(): array
    {
        return [
            'index' => ListCompanySetupSubmissions::route('/'),
            'view' => ViewCompanySetupSubmission::route('/{record}'),
        ];
    }
}
