<?php

namespace App\Features\Registry\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SetupFormResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'company_type' => $this->company_type->value,
            'description' => $this->description,
            'fields' => $this->schemaFields(),
        ];
    }
}
