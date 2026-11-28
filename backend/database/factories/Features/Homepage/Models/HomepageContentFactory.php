<?php

namespace Database\Factories\Features\Homepage\Models;

use App\Features\Homepage\Models\HomepageContent;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<HomepageContent>
 */
class HomepageContentFactory extends Factory
{
    protected $model = HomepageContent::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'page_key' => HomepageContent::PAGE_KEY,
            'title' => 'Every sale needs a bridge you can trust.',
            'paragraph' => 'List what you have. Request what you need.',
            'title_font_size' => 74,
            'title_color' => '#0d2236',
            'paragraph_color' => '#52616f',
            'hero_image' => null,
            'is_published' => false,
        ];
    }
}
