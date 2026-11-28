<?php

namespace App\Features\Directory\Http\Controllers\Api;

use App\Features\Directory\Models\Category;
use App\Features\Directory\Models\Industry;
use App\Features\Directory\Models\Location;
use App\Http\Controllers\Controller;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class ReferenceController extends Controller
{
    public function industries()
    {
        $rows = cache()->remember('ref.v2.industries', 300, function () {
            return Industry::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'slug'])->toArray();
        });

        return ApiResponse::success($rows, 'Industries retrieved successfully.');
    }

    public function categories(Request $request)
    {
        $industry = $request->string('industry')->toString();
        $cacheKey = 'ref.v2.categories.'.($industry ?: 'all');

        $rows = cache()->remember($cacheKey, 300, function () use ($request) {
            return Category::query()
                ->where('is_active', true)
                ->when($request->string('industry')->isNotEmpty(), function ($query) use ($request) {
                    $query->whereHas('industry', fn ($ind) => $ind->where('slug', $request->string('industry')));
                })
                ->orderBy('name')
                ->get(['id', 'industry_id', 'name', 'slug'])
                ->toArray();
        });

        return ApiResponse::success($rows, 'Categories retrieved successfully.');
    }

    public function locations(Request $request)
    {
        $type = (string) $request->input('type', '');
        $parentId = (string) $request->input('parent_id', '');
        $cacheKey = 'ref.v2.locations.'.md5("{$type}_{$parentId}");

        $rows = cache()->remember($cacheKey, 300, function () use ($request) {
            return Location::query()
                ->where('is_active', true)
                ->when($request->filled('type'), fn ($query) => $query->where('type', $request->string('type')))
                ->when($request->filled('parent_id'), fn ($query) => $query->where('parent_id', $request->string('parent_id')))
                ->orderBy('name')
                ->get(['id', 'parent_id', 'type', 'name', 'slug', 'country_code'])
                ->toArray();
        });

        return ApiResponse::success($rows, 'Locations retrieved successfully.');
    }

    public function companyTypes()
    {
        $results = cache()->remember('ref.company_types', 60, function () {
            $defaultTypes = [
                ['name' => 'LLP', 'type' => 'llp'],
                ['name' => 'Private Limited', 'type' => 'pvt-ltd'],
                ['name' => 'One Person Company', 'type' => 'opc'],
                ['name' => 'Section 8', 'type' => 'section-8'],
                ['name' => 'Nidhi Company', 'type' => 'nidhi'],
                ['name' => 'Producer Company', 'type' => 'producer'],
            ];

            $forms = \App\Features\Registry\Models\CompanySetupForm::query()
                ->orderByDesc('is_active')
                ->orderByDesc('updated_at')
                ->get(['id', 'title', 'company_type', 'is_active', 'slug']);

            $seen = [];
            $items = [];

            foreach ($forms as $form) {
                $rawType = $form->company_type instanceof \App\Features\Companies\Enums\CompanyType
                    ? $form->company_type->value
                    : (string) $form->company_type;

                if ($rawType === '' || isset($seen[$rawType])) {
                    continue;
                }
                $seen[$rawType] = true;

                $label = \App\Features\Companies\Enums\CompanyType::tryFrom($rawType)?->label()
                    ?? \Illuminate\Support\Str::headline(str_replace('-', ' ', $rawType));

                $items[] = [
                    'name' => $label,
                    'type' => $rawType,
                    'form_title' => $form->title,
                    'is_active' => (bool) $form->is_active,
                ];
            }

            foreach ($defaultTypes as $def) {
                if (! isset($seen[$def['type']])) {
                    $seen[$def['type']] = true;
                    $items[] = [
                        'name' => $def['name'],
                        'type' => $def['type'],
                        'form_title' => null,
                        'is_active' => true,
                    ];
                }
            }

            return $items;
        });

        return ApiResponse::success($results, 'Company types retrieved successfully.');
    }
}
