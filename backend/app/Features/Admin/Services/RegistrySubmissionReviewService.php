<?php

namespace App\Features\Admin\Services;

use App\Features\Auth\Models\User;
use App\Features\Core\Services\AuditLogger;
use App\Features\Registry\Enums\RegistrySubmissionStatus;
use App\Features\Registry\Models\RegistrySubmission;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RegistrySubmissionReviewService
{
    public function __construct(private readonly AuditLogger $audit) {}

    public function approve(RegistrySubmission $submission, User $admin): RegistrySubmission
    {
        return $this->review($submission, $admin, RegistrySubmissionStatus::Approved);
    }

    public function reject(
        RegistrySubmission $submission,
        User $admin,
        ?string $note = null,
    ): RegistrySubmission {
        return $this->review($submission, $admin, RegistrySubmissionStatus::Rejected, $note);
    }

    private function review(
        RegistrySubmission $submission,
        User $admin,
        RegistrySubmissionStatus $status,
        ?string $note = null,
    ): RegistrySubmission {
        return DB::transaction(function () use ($submission, $admin, $status, $note): RegistrySubmission {
            $submission = RegistrySubmission::query()
                ->whereKey($submission->id)
                ->lockForUpdate()
                ->firstOrFail();
            if (! in_array($submission->status, [
                RegistrySubmissionStatus::Pending,
                RegistrySubmissionStatus::Unverified,
            ], true)) {
                throw ValidationException::withMessages([
                    'status' => ['This registry submission has already been reviewed.'],
                ]);
            }

            $submission->update([
                'status' => $status,
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
                'admin_note' => $note,
            ]);

            $this->audit->log('registry.reviewed', $submission, $admin, [
                'status' => $status->value,
            ]);

            return $submission->refresh()->load('user');
        });
    }
}
