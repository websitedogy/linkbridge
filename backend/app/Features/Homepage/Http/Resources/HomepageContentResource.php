<?php

namespace App\Features\Homepage\Http\Resources;

use App\Features\Homepage\Models\HomepageContent;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;
use LogicException;

class HomepageContentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        if (! ($this->resource instanceof HomepageContent)) {
            throw new LogicException('Homepage content resources require a homepage content model.');
        }

        $content = $this->resource;

        return [
            'title' => $content->title,
            'paragraph' => $content->paragraph,
            'title_font_size' => $content->title_font_size,
            'title_color' => $content->title_color,
            'paragraph_color' => $content->paragraph_color,
            'image_url' => $content->hero_image
                ? Storage::disk('public')->url($content->hero_image)
                : null,
        ];
    }
}
