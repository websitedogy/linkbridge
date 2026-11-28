<?php

namespace App\Features\Admin\Http\Controllers\Api;

use App\Features\Admin\Services\RegistrySubmissionReviewService;
use App\Features\Registry\Http\Resources\RegistrySubmissionResource;
use App\Features\Registry\Models\RegistrySubmission;
use App\Http\Controllers\Controller;
use App\Support\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminRegistrySubmissionController extends Controller
{
    public function index(Request $request)
    {
        abort_unless($request->user()->isAdmin(), 403);

        $rows = RegistrySubmission::query()
            ->with(['user', 'latestSetupSubmission.listing'])
            ->when($request->filled('status'), fn ($query) => $query->where('status', strtolower((string) $request->string('status'))))
            ->latest()
            ->paginate(20);

        return ApiResponse::success(
            RegistrySubmissionResource::collection($rows->items()),
            'Registry submissions retrieved successfully.',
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
        RegistrySubmission $registrySubmission,
        RegistrySubmissionReviewService $review,
    ) {
        abort_unless($request->user()->isAdmin(), 403);

        $data = $request->validate([
            'status' => ['required', Rule::in(['approved', 'rejected'])],
            'admin_note' => ['nullable', 'string', 'max:2000'],
        ]);

        $submission = $data['status'] === 'approved'
            ? $review->approve($registrySubmission, $request->user())
            : $review->reject($registrySubmission, $request->user(), $data['admin_note'] ?? null);

        return ApiResponse::success(
            new RegistrySubmissionResource($submission->load('user', 'latestSetupSubmission')),
            'Registry submission reviewed successfully.',
        );
    }
}
