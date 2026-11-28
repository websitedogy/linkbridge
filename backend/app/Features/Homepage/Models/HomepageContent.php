<?php

namespace App\Features\Homepage\Models;

use Database\Factories\Features\Homepage\Models\HomepageContentFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HomepageContent extends Model
{
    /** @use HasFactory<HomepageContentFactory> */
    use HasFactory;

    public const PAGE_KEY = 'homepage';

    protected $fillable = [
        'title',
        'paragraph',
        'title_font_size',
        'title_color',
        'paragraph_color',
        'hero_image',
        'is_published',
    ];

    protected $attributes = [
        'page_key' => self::PAGE_KEY,
        'title_font_size' => 74,
        'title_color' => '#0d2236',
        'paragraph_color' => '#52616f',
        'is_published' => false,
    ];

    protected function casts(): array
    {
        return [
            'title_font_size' => 'integer',
            'is_published' => 'boolean',
        ];
    }
}
