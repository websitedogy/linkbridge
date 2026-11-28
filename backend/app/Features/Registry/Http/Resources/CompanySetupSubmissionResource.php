<?php

namespace App\Features\Registry\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CompanySetupSubmissionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'registry_submission_id' => $this->registry_submission_id,
            'form_id' => $this->form_id,
            'answers' => $this->answers,
            'status' => strtoupper($this->status),
            'admin_note' => $this->admin_note,
            'listing_id' => $this->listing_id,
            'created_at' => $this->created_at,
            'reviewed_at' => $this->reviewed_at,
            'company_name' => $this->whenLoaded('registrySubmission', fn () => $this->registrySubmission->company_name),
            'form_title' => $this->whenLoaded('form', fn () => $this->form->title),
            'listing_slug' => $this->whenLoaded('listing', fn () => $this->listing?->slug),
        ];
    }
}
