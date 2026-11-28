<?php

namespace Database\Seeders;

use App\Features\Homepage\Models\HomepageContent;
use Illuminate\Database\Seeder;

class HomepageContentSeeder extends Seeder
{
    public function run(): void
    {
        HomepageContent::query()->firstOrCreate(
            ['page_key' => HomepageContent::PAGE_KEY],
            [
                'title' => 'Every sale needs a bridge you can trust.',
                'paragraph' => 'List what you have. Request what you need. LinkBridge matches verified buyers and sellers, and holds the payment until the goods arrive.',
                'title_font_size' => 74,
                'title_color' => '#0d2236',
                'paragraph_color' => '#52616f',
                'is_published' => false,
            ],
        );
    }
}
