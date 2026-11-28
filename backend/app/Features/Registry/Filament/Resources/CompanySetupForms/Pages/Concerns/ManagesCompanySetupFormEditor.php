<?php

namespace App\Features\Registry\Filament\Resources\CompanySetupForms\Pages\Concerns;

use App\Features\Companies\Enums\CompanyType;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

trait ManagesCompanySetupFormEditor
{
    public bool $editingForm = false;

    public bool $isPreviewing = false;

    public int $activeQuestionIndex = 0;

    public function addQuestion(string $type = 'radio'): void
    {
        $type = $this->normalizeQuestionType($type);
        $fields = $this->data['fields'] ?? [];
        $index = count($fields) + 1;

        $label = match ($type) {
            'file', 'files' => 'Document upload',
            'image', 'images' => 'Image upload',
            'textarea' => 'Paragraph',
            'text' => 'Short answer',
            'date' => 'Date',
            default => 'Untitled Question',
        };

        $fields[] = [
            'key' => 'question_'.$index,
            'label' => $label,
            'type' => $type,
            'required' => false,
            'visible_to_buyers' => ! in_array($type, ['industry', 'category', 'business_type'], true),
            'options' => $this->hasChoices($type) ? ['Option 1'] : [],
        ];

        $this->data['fields'] = $fields;
        $this->activeQuestionIndex = count($fields) - 1;
    }

    public function changeQuestionType(int $index, string $type): void
    {
        if (! isset($this->data['fields'][$index])) {
            return;
        }

        $type = $this->normalizeQuestionType($type);
        $oldType = $this->data['fields'][$index]['type'] ?? 'text';
        $this->data['fields'][$index]['type'] = $type;

        if ($this->hasChoices($type) && empty($this->data['fields'][$index]['options'])) {
            $this->data['fields'][$index]['options'] = ['Option 1'];
        }

        $curLabel = trim((string) ($this->data['fields'][$index]['label'] ?? ''));
        if ($curLabel === '' || $curLabel === 'Untitled Question' || $curLabel === 'Untitled question') {
            if (in_array($type, ['file', 'files'], true)) {
                $this->data['fields'][$index]['label'] = 'Document upload';
            } elseif (in_array($type, ['image', 'images'], true)) {
                $this->data['fields'][$index]['label'] = 'Image upload';
            }
        }
    }

    public function addOtherOption(int $questionIndex): void
    {
        if (! isset($this->data['fields'][$questionIndex])) {
            return;
        }

        $options = array_values($this->data['fields'][$questionIndex]['options'] ?? []);
        if (! in_array('Other...', $options, true)) {
            $options[] = 'Other...';
            $this->data['fields'][$questionIndex]['options'] = $options;
        }
    }

    public function removeQuestion(int $index): void
    {
        $fields = $this->data['fields'] ?? [];

        if (! array_key_exists($index, $fields)) {
            return;
        }

        array_splice($fields, $index, 1);
        $this->data['fields'] = array_values($fields);
        $this->activeQuestionIndex = max(0, min($index, count($fields) - 1));
    }

    public function duplicateQuestion(int $index): void
    {
        $fields = $this->data['fields'] ?? [];

        if (! array_key_exists($index, $fields)) {
            return;
        }

        $question = $fields[$index];
        $baseKey = Str::limit((string) ($question['key'] ?? 'question'), 56, '');
        $key = $baseKey.'_copy';
        $suffix = 2;

        while (collect($fields)->contains(fn (array $field): bool => ($field['key'] ?? null) === $key)) {
            $key = $baseKey.'_copy_'.$suffix++;
        }

        $question['key'] = $key;
        $question['label'] = ($question['label'] ?? 'Untitled question').' (copy)';
        array_splice($fields, $index + 1, 0, [$question]);
        $this->data['fields'] = array_values($fields);
        $this->activeQuestionIndex = $index + 1;
    }

    public function moveQuestion(int $index, int $direction): void
    {
        $fields = $this->data['fields'] ?? [];
        $newIndex = $index + $direction;

        if (! array_key_exists($index, $fields) || ! array_key_exists($newIndex, $fields)) {
            return;
        }

        [$fields[$index], $fields[$newIndex]] = [$fields[$newIndex], $fields[$index]];
        $this->data['fields'] = array_values($fields);
        $this->activeQuestionIndex = $newIndex;
    }

    public function addOption(int $questionIndex): void
    {
        if (! isset($this->data['fields'][$questionIndex])) {
            return;
        }

        $options = array_values($this->data['fields'][$questionIndex]['options'] ?? []);
        $options[] = 'Option '.(count($options) + 1);
        $this->data['fields'][$questionIndex]['options'] = $options;
    }

    public function removeOption(int $questionIndex, int $optionIndex): void
    {
        if (! isset($this->data['fields'][$questionIndex]['options'][$optionIndex])) {
            return;
        }

        $options = array_values($this->data['fields'][$questionIndex]['options']);
        array_splice($options, $optionIndex, 1);
        $this->data['fields'][$questionIndex]['options'] = $options;
    }

    public function togglePreview(): void
    {
        $this->isPreviewing = ! $this->isPreviewing;
    }

    public function focusQuestion(int $index): void
    {
        if (array_key_exists($index, $this->data['fields'] ?? [])) {
            $this->activeQuestionIndex = $index;
        }
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    protected function normalizeEditorData(array $data): array
    {
        $data['title'] = trim((string) ($data['title'] ?? ''));
        $data['company_type'] = trim((string) ($data['company_type'] ?? ''));
        $data['description'] = trim((string) ($data['description'] ?? ''));
        $data['is_active'] = (bool) ($data['is_active'] ?? false);

        $seenKeys = [];
        $data['fields'] = array_values(array_map(function (array $field, int $index) use (&$seenKeys): array {
            $type = $this->normalizeQuestionType((string) ($field['type'] ?? 'text'));
            $options = array_values(array_filter(
                array_map(fn ($option): string => trim((string) $option), $field['options'] ?? []),
                fn (string $option): bool => $option !== '',
            ));

            if ($this->hasChoices($type) && $options === []) {
                $options = ['Option 1'];
            }

            $label = trim((string) ($field['label'] ?? ''));
            if ($label === '') {
                $label = 'Untitled Question';
            }

            $rawKey = trim((string) ($field['key'] ?? ''));
            if ($rawKey === '' || ! preg_match('/^[a-z][a-z0-9_]{0,62}$/', $rawKey)) {
                $slug = Str::slug($label, '_') ?: 'question';
                $clean = preg_replace('/[^a-z0-9_]/', '', strtolower($slug)) ?: 'question';
                if (! preg_match('/^[a-z]/', $clean)) {
                    $clean = 'q_'.$clean;
                }
                $rawKey = substr($clean, 0, 50).'_'.($index + 1);
            }

            $baseKey = $rawKey;
            $counter = 2;
            while (isset($seenKeys[$rawKey])) {
                $rawKey = $baseKey.'_'.$counter++;
            }
            $seenKeys[$rawKey] = true;

            return [
                ...$field,
                'key' => $rawKey,
                'label' => $label,
                'type' => $type,
                'required' => (bool) ($field['required'] ?? false),
                'visible_to_buyers' => (bool) ($field['visible_to_buyers'] ?? true),
                'section' => trim((string) ($field['section'] ?? '')),
                'options' => $this->choiceOptions($options),
            ];
        }, array_filter($data['fields'] ?? [], 'is_array'), array_keys(array_filter($data['fields'] ?? [], 'is_array'))));

        $validated = validator(
            ['data' => $data],
            [
                'data.title' => ['required', 'string', 'max:120'],
                'data.company_type' => ['required', 'string', 'max:60'],
                'data.description' => ['nullable', 'string', 'max:2000'],
                'data.is_active' => ['boolean'],
                'data.fields' => ['required', 'array', 'min:1'],
                'data.fields.*.label' => ['required', 'string', 'max:120'],
                'data.fields.*.key' => ['required', 'string', 'max:63', 'distinct:strict', 'regex:/^[a-z][a-z0-9_]{0,62}$/'],
                'data.fields.*.type' => ['required', Rule::in([
                    'text', 'textarea', 'number', 'email', 'url', 'date', 'select', 'radio',
                    'checkboxes', 'industry', 'category', 'business_type', 'image', 'images', 'file', 'files',
                ])],
                'data.fields.*.required' => ['boolean'],
                'data.fields.*.visible_to_buyers' => ['boolean'],
                'data.fields.*.section' => ['nullable', 'string', 'max:120'],
                'data.fields.*.options' => ['nullable', 'array'],
                'data.fields.*.options.*' => ['nullable', 'string', 'max:120'],
            ],
        )->validate()['data'];

        foreach ($validated['fields'] as $index => $field) {
            if ($this->hasChoices($field['type']) && $field['options'] === []) {
                throw ValidationException::withMessages([
                    "data.fields.{$index}.options" => ['Add at least one choice to this question.'],
                ]);
            }
        }

        return $validated;
    }

    /**
     * @param  list<string>  $options
     * @return array<string, string>
     */
    private function choiceOptions(array $options): array
    {
        $result = [];

        foreach ($options as $option) {
            $base = Str::slug($option, '_') ?: 'option';
            $key = $base;
            $suffix = 2;

            while (array_key_exists($key, $result)) {
                $key = $base.'_'.$suffix++;
            }

            $result[$key] = $option;
        }

        return $result;
    }

    private function normalizeQuestionType(string $type): string
    {
        return in_array($type, [
            'text', 'textarea', 'number', 'email', 'url', 'date', 'select', 'radio',
            'checkboxes', 'industry', 'category', 'business_type', 'image', 'images',
            'file', 'files',
        ], true) ? $type : 'text';
    }

    private function hasChoices(string $type): bool
    {
        return in_array($type, ['select', 'radio', 'checkboxes'], true);
    }
}
