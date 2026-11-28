<?php

namespace App\Features\Registry\Http\Controllers\Api;

use App\Features\Companies\Enums\BusinessType;
use App\Features\Registry\Enums\RegistrySubmissionStatus;
use App\Features\Registry\Http\Resources\CompanySetupSubmissionResource;
use App\Features\Registry\Http\Resources\SetupFormResource;
use App\Features\Registry\Models\CompanySetupForm;
use App\Features\Registry\Models\CompanySetupSubmission;
use App\Features\Registry\Models\RegistrySubmission;
use App\Http\Controllers\Controller;
use App\Support\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class CompanySetupController extends Controller
{
    public function form(Request $request, RegistrySubmission $registrySubmission)
    {
        $this->authorizeSubmission($request, $registrySubmission);

        abort_unless($registrySubmission->status === RegistrySubmissionStatus::Approved, 409, 'Registry details must be approved before setup.');

        $form = CompanySetupForm::query()
            ->activeForCompanyType($registrySubmission->company_type)
            ->latest()
            ->first();
        abort_if($form === null, 404, 'The company setup form is not available yet.');

        return ApiResponse::success(new SetupFormResource($form), 'Company setup form retrieved successfully.');
    }

    public function submit(Request $request, RegistrySubmission $registrySubmission)
    {
        $this->authorizeSubmission($request, $registrySubmission);

        abort_unless($registrySubmission->status === RegistrySubmissionStatus::Approved, 409, 'Registry details must be approved before setup.');

        $form = CompanySetupForm::query()
            ->activeForCompanyType($registrySubmission->company_type)
            ->latest()
            ->first();
        abort_if($form === null, 404, 'The company setup form is not available yet.');

        $request->validate([
            'form_id' => ['required', 'uuid', Rule::in([$form->id])],
        ]);

        $answers = $request->input('answers', []);
        if (is_string($answers)) {
            $decoded = json_decode($answers, true);
            if (! is_array($decoded)) {
                throw ValidationException::withMessages([
                    'answers' => ['The submitted answers must be a valid JSON object.'],
                ]);
            }
            $answers = $decoded;
        }

        if (! is_array($answers)) {
            throw ValidationException::withMessages([
                'answers' => ['The submitted answers must be an object.'],
            ]);
        }

        $fields = $form->schemaFields();
        $fileKeys = collect($fields)
            ->whereIn('type', ['image', 'images', 'file', 'files'])
            ->pluck('key')
            ->all();
        $answerKeys = collect($fields)
            ->reject(fn (array $field): bool => in_array($field['type'], ['image', 'images', 'file', 'files'], true))
            ->pluck('key')
            ->all();
        $unknownKeys = array_diff(array_keys($answers), $answerKeys);
        if ($unknownKeys !== []) {
            throw ValidationException::withMessages([
                'answers' => ['The submission contains fields that are not in the active form.'],
            ]);
        }

        $answerRules = ['answers' => ['required', 'array']];
        foreach ($fields as $field) {
            $key = $field['key'];
            $type = $field['type'];
            if (in_array($type, ['image', 'images', 'file', 'files'], true)) {
                continue;
            }

            $rules = [$field['required'] ? 'required' : 'nullable'];
            if ($type === 'industry') {
                $rules[] = Rule::exists('industries', 'id')->where('is_active', true);
            } elseif ($type === 'category') {
                $rules[] = Rule::exists('categories', 'id')->where('is_active', true);
            } elseif ($type === 'business_type') {
                $rules[] = Rule::in(array_column(BusinessType::cases(), 'value'));
            } elseif (in_array($type, ['select', 'radio'], true)) {
                $rules[] = Rule::in(array_keys($field['options']));
            } elseif ($type === 'checkboxes') {
                $rules[] = 'array';
                $answerRules["answers.$key.*"] = [Rule::in(array_keys($field['options']))];
            } elseif ($type === 'number') {
                $rules[] = in_array($key, ['employee_min', 'employee_max', 'number_of_partners'], true) ? 'integer' : 'numeric';
                $rules[] = 'min:0';
                $rules[] = $key === 'ownership_percentage' ? 'max:100' : 'max:90000000000000000';
            } elseif ($type === 'email') {
                $rules[] = 'email';
                $rules[] = 'max:255';
            } elseif ($type === 'url') {
                $rules[] = 'url';
                $rules[] = 'max:2048';
            } elseif ($type === 'date') {
                $rules[] = 'date';
            } else {
                $rules[] = 'string';
                $rules[] = 'max:10000';
            }

            $answerRules["answers.$key"] = $rules;
        }

        $validated = Validator::make(['answers' => $answers], $answerRules)->validate();
        $this->validateIndustryCategory($answers);
        $this->validateRanges($answers);
        $this->validateFiles($request, $fields);

        $submission = DB::transaction(function () use ($request, $registrySubmission, $form, $validated, $fields, $fileKeys): CompanySetupSubmission {
            $lockedRegistry = RegistrySubmission::query()
                ->whereKey($registrySubmission->id)
                ->lockForUpdate()
                ->firstOrFail();
            $existing = $lockedRegistry->latestSetupSubmission()->lockForUpdate()->first();
            if ($existing?->status === 'pending' || $existing?->status === 'approved') {
                throw ValidationException::withMessages([
                    'setup' => ['A setup submission is already awaiting review or has been approved.'],
                ]);
            }

            $submission = new CompanySetupSubmission;
            $submission->registry_submission_id = $lockedRegistry->id;
            $submission->user_id = $request->user()->id;
            $submission->form_id = $form->id;
            $submission->answers = $validated['answers'];
            $submission->status = 'pending';
            $submission->save();

            $answers = $submission->answers;
            foreach ($fields as $field) {
                if (! in_array($field['key'], $fileKeys, true)) {
                    continue;
                }

                $files = $request->file('files.'.$field['key']);
                $files = is_array($files) ? $files : ($files === null ? [] : [$files]);
                $isImage = in_array($field['type'], ['image', 'images'], true);
                $answers[$field['key']] = array_map(function ($file) use ($submission, $isImage) {
                    $disk = $isImage
                        ? config('linksbridge.media_disk')
                        : config('linksbridge.private_media_disk');
                    $path = $file->store('company-setups/'.$submission->id, $disk);

                    return [
                        'path' => $path,
                        'name' => $file->getClientOriginalName(),
                        'mime_type' => $file->getMimeType() ?: 'application/octet-stream',
                        'size' => $file->getSize() ?: 0,
                        'disk' => $disk,
                    ];
                }, $files);
            }

            $submission->update(['answers' => $answers]);

            return $submission;
        });

        return ApiResponse::success(
            new CompanySetupSubmissionResource($submission),
            'Company setup submitted for review.',
            status: 201,
        );
    }

    private function authorizeSubmission(Request $request, RegistrySubmission $submission): void
    {
        abort_unless($submission->user_id === $request->user()->id, 404);
    }

    private function validateIndustryCategory(array $answers): void
    {
        if (! isset($answers['category_id'])) {
            return;
        }

        $categoryMatches = DB::table('categories')
            ->where('id', $answers['category_id'])
            ->where('is_active', true)
            ->when(isset($answers['industry_id']), fn ($query) => $query->where('industry_id', $answers['industry_id']))
            ->exists();
        $industryIsActive = ! isset($answers['industry_id']) || DB::table('industries')
            ->where('id', $answers['industry_id'])
            ->where('is_active', true)
            ->exists();

        if (! $categoryMatches || ! $industryIsActive) {
            throw ValidationException::withMessages([
                'answers.category_id' => ['Choose a category within the selected industry.'],
            ]);
        }
    }

    private function validateRanges(array $answers): void
    {
        foreach ([
            ['revenue_min', 'revenue_max'],
            ['profit_min', 'profit_max'],
            ['employee_min', 'employee_max'],
        ] as [$minimumKey, $maximumKey]) {
            if (isset($answers[$minimumKey], $answers[$maximumKey])
                && $answers[$minimumKey] > $answers[$maximumKey]) {
                throw ValidationException::withMessages([
                    "answers.{$maximumKey}" => ['The maximum must be greater than or equal to the minimum.'],
                ]);
            }
        }
    }

    private function validateFiles(Request $request, array $fields): void
    {
        $rules = [];
        foreach ($fields as $field) {
            if (! in_array($field['type'], ['image', 'images', 'file', 'files'], true)) {
                continue;
            }

            $base = $field['required'] ? 'required' : 'nullable';
            $isImage = in_array($field['type'], ['image', 'images'], true);
            $isMultiple = in_array($field['type'], ['images', 'files'], true);
            $fileRules = $isImage
                ? ['file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120']
                : ['file', 'mimes:pdf,jpg,jpeg,png,webp,doc,docx,xls,xlsx,csv,txt', 'max:10240'];
            $rules['files.'.$field['key']] = $isMultiple
                ? [$base, 'array', 'max:10']
                : [$base, ...$fileRules];

            if ($isMultiple) {
                $rules['files.'.$field['key'].'.*'] = $fileRules;
            }
        }

        if ($rules !== []) {
            Validator::make(['files' => $request->file('files', [])], $rules)->validate();
        }
    }
}
