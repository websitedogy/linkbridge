<?php

namespace App\Features\Registry\Http\Controllers\Admin;

use App\Features\Auth\Enums\UserStatus;
use App\Features\Auth\Models\User;
use App\Features\Registry\Models\CompanySetupSubmission;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class CompanySetupDocumentController extends Controller
{
    public function download(
        CompanySetupSubmission $submission,
        string $fieldKey,
        int $fileIndex,
    ) {
        $user = Auth::guard('web')->user();
        abort_unless(
            $user instanceof User && $user->isAdmin() && $user->status === UserStatus::Active,
            403,
            'Only active staff can download company setup documents.',
        );

        $submission->loadMissing('form');
        $field = collect($submission->form->schemaFields())
            ->first(fn (array $candidate): bool => $candidate['key'] === $fieldKey
                && in_array($candidate['type'], ['file', 'files'], true));
        abort_if($field === null, 404);

        $file = $submission->answers[$fieldKey][$fileIndex] ?? null;
        abort_unless(is_array($file) && filled($file['path'] ?? null), 404);
        $disk = $file['disk'] ?? config('linksbridge.private_media_disk');
        abort_unless(in_array($disk, [config('linksbridge.private_media_disk'), 'local'], true), 404);
        abort_unless(Storage::disk($disk)->exists($file['path']), 404);

        return Storage::disk($disk)->download(
            $file['path'],
            basename((string) ($file['name'] ?? 'document')),
        );
    }
}
