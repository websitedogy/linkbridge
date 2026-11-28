<?php

namespace App\Features\Homepage\Http\Controllers\Api;

use App\Features\Homepage\Http\Resources\HomepageContentResource;
use App\Features\Homepage\Models\HomepageContent;
use App\Http\Controllers\Controller;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class PublicHomepageController extends Controller
{
    public function show(): JsonResponse
    {
        $content = HomepageContent::query()
            ->where('page_key', HomepageContent::PAGE_KEY)
            ->where('is_published', true)
            ->first();

        return ApiResponse::success(
            $content ? new HomepageContentResource($content) : null,
            'Homepage content retrieved successfully.',
        );
    }
}
