<?php

use App\Features\Homepage\Http\Controllers\Api\PublicHomepageController;
use Illuminate\Support\Facades\Route;

Route::get('homepage', [PublicHomepageController::class, 'show'])
    ->name('homepage.show');
