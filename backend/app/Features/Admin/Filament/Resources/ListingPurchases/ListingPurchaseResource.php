<?php

namespace App\Features\Admin\Filament\Resources\ListingPurchases;

use App\Features\Auth\Models\User;
use App\Features\Payments\Models\ListingPurchase;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class ListingPurchaseResource extends Resource
{
    protected static ?string $model = ListingPurchase::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedDocumentText;

    protected static ?string $navigationLabel = 'Payments';

    protected static ?string $modelLabel = 'Payment';

    protected static ?string $pluralModelLabel = 'Payments';

    protected static ?int $navigationSort = 4;

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()
            ->with(['buyer', 'listing.company'])
            ->addSelect([
                'paid_total_minor' => ListingPurchase::query()
                    ->selectRaw('COALESCE(SUM(amount_minor), 0)')
                    ->whereColumn('listing_id', 'listing_purchases.listing_id')
                    ->whereColumn('buyer_id', 'listing_purchases.buyer_id')
                    ->where('status', 'paid'),
            ]);
    }

    public static function canViewAny(): bool
    {
        $user = auth()->user();

        return $user instanceof User && $user->isAdmin();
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

    public static function form(Schema $schema): Schema
    {
        return $schema->components([]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('buyer.name')
                    ->label('Buyer')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('buyer.email')
                    ->label('Buyer email')
                    ->searchable(),
                TextColumn::make('buyer.mobile')
                    ->label('Buyer mobile')
                    ->searchable()
                    ->placeholder('—'),
                TextColumn::make('listing.company.public_name')
                    ->label('Company')
                    ->searchable(),
                TextColumn::make('listing.title')
                    ->label('Listing')
                    ->searchable(),
                TextColumn::make('percentage')
                    ->label('Installment')
                    ->formatStateUsing(fn ($state): string => number_format((float) $state, 2).'%')
                    ->sortable(),
                TextColumn::make('amount_minor')
                    ->label('Paid this installment')
                    ->formatStateUsing(fn ($state): string => self::formatMinor((int) $state)),
                TextColumn::make('paid_total_minor')
                    ->label('Total paid')
                    ->formatStateUsing(fn ($state): string => self::formatMinor((int) $state)),
                TextColumn::make('remaining_amount')
                    ->label('Balance')
                    ->state(fn (ListingPurchase $record): string => self::formatMinor(
                        max(0, $record->total_amount_minor - (int) $record->paid_total_minor),
                    )),
                TextColumn::make('status')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'paid' => 'success',
                        'pending' => 'warning',
                        'failed', 'expired' => 'danger',
                        default => 'gray',
                    }),
                TextColumn::make('razorpay_order_id')
                    ->label('Razorpay order ID')
                    ->searchable()
                    ->placeholder('—'),
                TextColumn::make('razorpay_payment_id')
                    ->label('Razorpay payment ID')
                    ->searchable()
                    ->placeholder('—'),
                TextColumn::make('verified_at')
                    ->label('Payment verified')
                    ->dateTime()
                    ->sortable()
                    ->placeholder('—'),
                TextColumn::make('created_at')
                    ->label('Created')
                    ->dateTime()
                    ->sortable(),
            ])
            ->defaultSort('created_at', 'desc');
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListListingPurchases::route('/'),
        ];
    }

    private static function formatMinor(int $amount): string
    {
        return 'INR '.number_format($amount / 100, 2);
    }
}
