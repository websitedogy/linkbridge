<?php

namespace App\Features\Registry\Filament\Resources\CompanySetupForms\Pages;

use App\Features\Companies\Enums\CompanyType;
use App\Features\Registry\Filament\Resources\CompanySetupForms\CompanySetupFormResource;
use App\Features\Registry\Filament\Resources\CompanySetupForms\Pages\Concerns\ManagesCompanySetupFormEditor;
use App\Features\Registry\Models\CompanySetupForm;
use Filament\Resources\Pages\CreateRecord;
use Filament\Schemas\Schema;
use Illuminate\Support\Str;

class CreateCompanySetupForm extends CreateRecord
{
    use ManagesCompanySetupFormEditor;

    protected static string $resource = CompanySetupFormResource::class;

    protected string $view = 'filament.registry.company-setup-form-editor';

    protected static ?string $title = 'Create setup form';

    public function mount(): void
    {
        parent::mount();

        $this->data = [
            'title' => 'Untitled form',
            'company_type' => CompanyType::Llp->value,
            'description' => '',
            'fields' => [
                [
                    'key' => 'question_1',
                    'label' => 'Untitled Question',
                    'type' => 'radio',
                    'required' => false,
                    'visible_to_buyers' => true,
                    'options' => ['Option 1'],
                ],
            ],
            'is_active' => false,
        ];
    }

    public function form(Schema $schema): Schema
    {
        return $schema->statePath('data');
    }

    public function create(bool $another = false): void
    {
        $this->authorizeAccess();

        $data = $this->normalizeEditorData($this->data ?? []);
        $slug = Str::slug($data['title']) ?: 'company-setup';
        $baseSlug = $slug;
        $suffix = 2;

        while (CompanySetupForm::query()->where('slug', $slug)->exists()) {
            $slug = $baseSlug.'-'.$suffix++;
        }

        $this->record = CompanySetupForm::query()->create([
            ...$data,
            'slug' => $slug,
            'created_by' => auth()->id(),
        ]);

        $this->getCreatedNotification()?->send();

        if ($another) {
            $this->data = [
                'title' => 'Untitled form',
                'company_type' => CompanyType::Llp->value,
                'description' => '',
                'fields' => [
                    [
                        'key' => 'question_1',
                        'label' => 'Untitled Question',
                        'type' => 'radio',
                        'required' => false,
                        'visible_to_buyers' => true,
                        'options' => ['Option 1'],
                    ],
                ],
                'is_active' => false,
            ];

            return;
        }

        $this->redirect($this->getResourceUrl('index'));
    }
}
