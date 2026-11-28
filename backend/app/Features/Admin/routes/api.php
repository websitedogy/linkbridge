<?php

use App\Features\Admin\Http\Controllers\Api\AdminCompanySetupSubmissionController;
use App\Features\Admin\Http\Controllers\Api\AdminListingController;
use App\Features\Admin\Http\Controllers\Api\AdminRegistrySubmissionController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'role:admin|super_admin'])->prefix('admin')->group(function (): void {
    Route::get('listings', [AdminListingController::class, 'index']);
    Route::get('registry-submissions', [AdminRegistrySubmissionController::class, 'index']);
    Route::patch('registry-submissions/{registrySubmission}', [AdminRegistrySubmissionController::class, 'review']);
    Route::get('company-setup-submissions', [AdminCompanySetupSubmissionController::class, 'index']);
    Route::patch('company-setup-submissions/{companySetupSubmission}', [AdminCompanySetupSubmissionController::class, 'review']);
});
