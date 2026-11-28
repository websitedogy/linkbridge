<?php

namespace App\Features\Admin\Filament\Resources\HomepageContents\Schemas;

use Filament\Forms\Components\ColorPicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class HomepageContentForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Homepage hero copy')
                    ->columns(2)
                    ->schema([
                        TextInput::make('title')
                            ->required()
                            ->maxLength(150)
                            ->columnSpanFull(),
                        TextInput::make('title_font_size')
                            ->label('Title size (px)')
                            ->numeric()
                            ->integer()
                            ->minValue(46)
                            ->maxValue(96)
                            ->required()
                            ->helperText('The title scales down on smaller screens.'),
                        ColorPicker::make('title_color')
                            ->label('Title color')
                            ->hex()
                            ->required()
                            ->rules(['regex:/^#[0-9A-Fa-f]{6}$/']),
                        Textarea::make('paragraph')
                            ->required()
                            ->maxLength(1000)
                            ->rows(4)
                            ->helperText('The public paragraph uses a fixed 19px font size.')
                            ->columnSpanFull(),
                        ColorPicker::make('paragraph_color')
                            ->label('Paragraph color')
                            ->hex()
                            ->required()
                            ->rules(['regex:/^#[0-9A-Fa-f]{6}$/']),
                    ]),
                Section::make('Homepage hero image')
                    ->description('Choose an image, then drag and zoom it in the crop editor to fit the 16:9 homepage slot.')
                    ->schema([
                        FileUpload::make('hero_image')
                            ->label('Image slot')
                            ->image()
                            ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])
                            ->maxSize(5120)
                            ->disk('public')
                            ->directory('homepage')
                            ->visibility('public')
                            ->imageEditor()
                            ->imageEditorMode(2)
                            ->imageEditorViewportWidth(640)
                            ->imageEditorViewportHeight(360)
                            ->imageAspectRatio('16:9')
                            ->imageEditorAspectRatioOptions(['16:9'])
                            ->automaticallyOpenImageEditorForAspectRatio(),
                    ]),
                Section::make('Publishing')
                    ->schema([
                        Toggle::make('is_published')
                            ->label('Publish on homepage')
                            ->helperText('When enabled and saved, this content is shown on the public homepage.'),
                    ]),
            ]);
    }
}
