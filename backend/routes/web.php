<?php

use App\Features\Registry\Http\Controllers\Admin\CompanySetupDocumentController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::middleware('auth:web')->get(
    '/setup-submissions/{submission}/documents/{fieldKey}/{fileIndex}',
    [CompanySetupDocumentController::class, 'download'],
)->name('admin.company-setup-submissions.documents.download');
