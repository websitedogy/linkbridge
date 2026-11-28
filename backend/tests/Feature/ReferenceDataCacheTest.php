<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReferenceDataCacheTest extends TestCase
{
    use RefreshDatabase;

    public function test_reference_endpoints_cache_plain_arrays(): void
    {
        $pathsAndKeys = [
            ['/api/v1/industries', 'ref.v2.industries'],
            ['/api/v1/categories', 'ref.v2.categories.all'],
            ['/api/v1/locations?type=city', 'ref.v2.locations.'.md5('city_')],
        ];

        foreach ($pathsAndKeys as [$path, $cacheKey]) {
            $response = $this->getJson($path);

            $response->assertOk()->assertJsonPath('success', true);
            self::assertIsArray($response->json('data'));
            self::assertIsArray(cache()->get($cacheKey));
        }
    }
}
