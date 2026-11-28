<?php

namespace App\Features\Registry\Filament\Resources\CompanySetupForms\Pages;

use App\Features\Registry\Filament\Resources\CompanySetupForms\CompanySetupFormResource;
use App\Features\Registry\Filament\Resources\CompanySetupForms\Pages\Concerns\ManagesCompanySetupFormEditor;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;
use Filament\Schemas\Schema;

class EditCompanySetupForm extends EditRecord
{
    use ManagesCompanySetupFormEditor;

    protected static string $resource = CompanySetupFormResource::class;

    protected string $view = 'filament.registry.company-setup-form-editor';

    protected static ?string $title = 'Edit setup form';

    public function mount(int|string $record): void
    {
        parent::mount($record);

        $this->editingForm = true;
        $this->data = [
            'title' => $this->record->title,
            'company_type' => $this->record->company_type instanceof \App\Features\Companies\Enums\CompanyType ? $this->record->company_type->value : (string) $this->record->company_type,
            'description' => $this->record->description ?? '',
            'fields' => array_map(function (array $field): array {
                $field['options'] = array_values($field['options'] ?? []);

                return $field;
            }, $this->record->schemaFields()),
            'is_active' => $this->record->is_active,
        ];
    }

    public function form(Schema $schema): Schema
    {
        return $schema->statePath('data');
    }

    public function save(bool $shouldRedirect = true, bool $shouldSendSavedNotification = true): void
    {
        $this->authorizeAccess();

        $data = $this->normalizeEditorData($this->data ?? []);
        $this->record->fill($data)->save();

        if ($shouldSendSavedNotification) {
            $this->getSavedNotification()?->send();
        }

        if ($shouldRedirect) {
            $this->redirect($this->getResourceUrl('index'));
        }
    }

    protected function getHeaderActions(): array
    {
        return [DeleteAction::make()];
    }
}
