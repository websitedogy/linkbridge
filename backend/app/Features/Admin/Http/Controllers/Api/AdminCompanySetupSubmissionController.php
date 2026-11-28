<?php

namespace App\Features\Admin\Http\Controllers\Api;

use App\Features\Admin\Services\CompanySetupSubmissionReviewService;
use App\Features\Registry\Http\Resources\CompanySetupSubmissionResource;
use App\Features\Registry\Models\CompanySetupSubmission;
use App\Http\Controllers\Controller;
use App\Support\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminCompanySetupSubmissionController extends Controller
{
    public function index(Request $request)
    {
        abort_unless($request->user()->isAdmin(), 403);

        $rows = CompanySetupSubmission::query()
            ->with(['registrySubmission', 'form', 'listing'])
            ->when($request->filled('status'), fn ($query) => $query->where('status', strtolower((string) $request->string('status'))))
            ->latest()
            ->paginate(20);

        return ApiResponse::success(
            CompanySetupSubmissionResource::collection($rows->items()),
            'Company setup submissions retrieved successfully.',
            meta: [
                'current_page' => $rows->currentPage(),
                'per_page' => $rows->perPage(),
                'total' => $rows->total(),
                'last_page' => $rows->lastPage(),
            ],
        );
    }

    public function review(
        Request $request,
        CompanySetupSubmission $companySetupSubmission,
        CompanySetupSubmissionReviewService $review,
    ) {
        abort_unless($request->user()->isAdmin(), 403);

        $data = $request->validate([
            'status' => ['required', Rule::in(['approved', 'rejected'])],
            'admin_note' => ['required_if:status,rejected', 'nullable', 'string', 'max:2000'],
        ]);

        $submission = $data['status'] === 'approved'
            ? $review->approve($companySetupSubmission, $request->user())
            : $review->reject($companySetupSubmission, $request->user(), $data['admin_note']);

        return ApiResponse::success(
            new CompanySetupSubmissionResource($submission),
            'Company setup submission reviewed successfully.',
        );
    }
}
