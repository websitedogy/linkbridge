<?php

namespace App\Features\Admin\Filament\Pages;

use App\Features\Payments\Models\PaymentGatewaySetting;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Illuminate\Validation\ValidationException;
use UnitEnum;

class RazorpaySettings extends Page
{
    protected static string|\BackedEnum|null $navigationIcon = Heroicon::OutlinedCreditCard;

    protected static ?string $navigationLabel = 'Razorpay';

    protected static ?int $navigationSort = 3;

    protected static string|UnitEnum|null $navigationGroup = 'Payments';

    protected static ?string $title = 'Razorpay Settings';

    protected string $view = 'filament.pages.razorpay-settings';

    public ?array $data = [];

    public bool $secretConfigured = false;

    public function mount(): void
    {
        $settings = PaymentGatewaySetting::query()->firstWhere('gateway', 'razorpay');
        $this->secretConfigured = filled($settings?->key_secret);

        $this->form->fill([
            'key_id' => $settings?->key_id,
            'key_secret' => '',
            'environment' => $settings?->environment ?? 'test',
            'is_active' => $settings?->is_active ?? false,
        ]);
    }

    public function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Razorpay account')
                    ->description('Use your Razorpay account keys. Secret keys are encrypted at rest and never sent to the website.')
                    ->columns(2)
                    ->schema([
                        TextInput::make('key_id')
                            ->label('Key ID')
                            ->required()
                            ->maxLength(100),
                        TextInput::make('key_secret')
                            ->label('Key Secret')
                            ->password()
                            ->revealable()
                            ->maxLength(255)
                            ->helperText($this->secretConfigured
                                ? 'A secret is saved and hidden. Leave blank to keep it, or enter a new one to replace it.'
                                : 'No secret is saved. Enter the key secret from your Razorpay dashboard.'),
                        Select::make('environment')
                            ->label('Environment')
                            ->options([
                                'test' => 'Test mode',
                                'live' => 'Live mode',
                            ])
                            ->required()
                            ->helperText('Live mode can collect real payments. Start with Razorpay test keys.'),
                        Toggle::make('is_active')
                            ->label('Enable Razorpay checkout')
                            ->helperText('Buyers can pay only while this is enabled.'),
                    ]),
            ])
            ->statePath('data');
    }

    public function save(): void
    {
        $data = $this->form->getState();
        $settings = PaymentGatewaySetting::query()->firstOrNew(['gateway' => 'razorpay']);
        $secret = trim((string) ($data['key_secret'] ?? ''));
        $keyId = trim((string) $data['key_id']);
        $environment = $data['environment'];

        if (
            $settings->exists
            && ($settings->key_id !== $keyId || $settings->environment !== $environment)
            && $secret === ''
        ) {
            throw ValidationException::withMessages([
                'data.key_secret' => ['Enter the matching Key Secret when changing the Key ID or environment.'],
            ]);
        }

        if ($secret !== '') {
            $settings->key_secret = $secret;
        }

        $settings->key_id = $keyId;
        $settings->environment = $environment;
        $settings->is_active = (bool) ($data['is_active'] ?? false);

        if ($settings->is_active && (blank($settings->key_id) || blank($settings->key_secret))) {
            throw ValidationException::withMessages([
                'data.key_secret' => ['Enter a Key ID and Key Secret before enabling Razorpay.'],
            ]);
        }

        $keyPrefix = $settings->environment === 'live' ? 'rzp_live_' : 'rzp_test_';
        if ($settings->is_active && ! str_starts_with($settings->key_id, $keyPrefix)) {
            throw ValidationException::withMessages([
                'data.key_id' => ['The Key ID prefix does not match the selected environment.'],
            ]);
        }

        $settings->save();
        $this->secretConfigured = filled($settings->key_secret);

        $this->form->fill([
            'key_id' => $settings->key_id,
            'key_secret' => '',
            'environment' => $settings->environment,
            'is_active' => $settings->is_active,
        ]);

        Notification::make()
            ->success()
            ->title('Razorpay settings saved')
            ->send();
    }
}
