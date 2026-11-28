<?php

namespace App\Features\Auth\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'mobile' => $this->mobile,
            'status' => strtoupper($this->status->value),
            'email_verified_at' => $this->email_verified_at,
            'mobile_verified_at' => $this->mobile_verified_at,
            'profile' => $this->whenLoaded('profile', function (): array {
                $profile = $this->profile->toArray();
                $profile['profile_image_url'] = $this->profile->profile_image
                    ? Storage::disk('public')->url($this->profile->profile_image)
                    : null;

                return $profile;
            }),
        ];
    }
}
