<?php

namespace App\Features\Auth\Services;

use App\Features\Auth\Enums\UserStatus;
use App\Features\Auth\Enums\VerificationStatus;
use App\Features\Auth\Models\User;
use App\Features\Core\Services\AuditLogger;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;
use Illuminate\Validation\ValidationException;

class AuthService
{
    public function __construct(
        private readonly AuditLogger $audit,
        private readonly OtpService $otp,
    ) {}

    public function register(array $data): array
    {
        $email = strtolower(trim((string) $data['email']));
        $mobile = trim((string) $data['mobile']);
        $name = trim((string) $data['name']);

        $existing = User::query()->whereRaw('lower(email) = ?', [$email])->first();
        if ($existing !== null && $existing->status === UserStatus::Active) {
            throw ValidationException::withMessages([
                'email' => ['This account already exists. Please login.'],
            ]);
        }

        $otherMobile = User::query()
            ->where('mobile', $mobile)
            ->when($existing, fn ($query) => $query->where('id', '!=', $existing->id))
            ->first();
        if ($otherMobile !== null) {
            throw ValidationException::withMessages([
                'mobile' => ['This account already exists. Please login.'],
            ]);
        }

        $user = DB::transaction(function () use ($data, $email, $mobile, $name, $existing) {
            if ($existing !== null) {
                $existing->name = $name;
                $existing->mobile = $mobile;
                $existing->role = null;
                $existing->save();
                $this->initializeMarketplaceMember($existing, $name);

                return $existing->load(['profile', 'buyerProfile', 'sellerProfile']);
            }

            $user = User::query()->create([
                'name' => $name,
                'email' => $email,
                'mobile' => $mobile,
                'password' => $data['password'] ?? Str::password(32),
                'role' => null,
                'status' => UserStatus::PendingVerification,
            ]);

            $this->initializeMarketplaceMember($user, $name);
            $this->audit->log('auth.registered', $user, $user);

            return $user->load(['profile', 'buyerProfile', 'sellerProfile']);
        });

        return $this->challenge($user);
    }

    public function requestLoginOtp(string $email): array
    {
        $user = User::query()->whereRaw('lower(email) = ?', [strtolower(trim($email))])->first();

        if ($user === null) {
            throw ValidationException::withMessages([
                'email' => ['No account found. Please sign up.'],
            ]);
        }

        if ($user->status === UserStatus::Suspended) {
            throw ValidationException::withMessages([
                'email' => ['This account is suspended.'],
            ]);
        }

        return $this->challenge($user);
    }

    public function verifyOtp(string $email, string $code): array
    {
        $this->otp->verify($email, $code);

        $user = User::query()->whereRaw('lower(email) = ?', [strtolower(trim($email))])->first();
        if ($user === null) {
            throw ValidationException::withMessages([
                'email' => ['No account found. Please sign up.'],
            ]);
        }

        if ($user->status === UserStatus::Suspended) {
            throw ValidationException::withMessages([
                'email' => ['This account is suspended.'],
            ]);
        }

        if ($user->status !== UserStatus::Active) {
            $user->status = UserStatus::Active;
            $user->email_verified_at = now();
            $user->save();
        }

        $token = $user->createToken('api')->plainTextToken;
        $this->audit->log('auth.login', $user, $user);

        return [$user->load(['profile', 'buyerProfile', 'sellerProfile']), $token];
    }

    public function updateProfile(User $user, array $data): User
    {
        $profileImage = $data['profile_image'] ?? null;
        unset($data['profile_image']);

        if (! empty($data['password'])) {
            if (empty($data['current_password']) || ! Hash::check($data['current_password'], $user->password)) {
                throw ValidationException::withMessages([
                    'current_password' => ['Current password is incorrect.'],
                ]);
            }

            $user->password = $data['password'];
        }

        $profileImagePath = null;
        if ($profileImage instanceof UploadedFile) {
            $profileImagePath = $profileImage->storePublicly('profile-images/'.$user->id, 'public');
            if (! is_string($profileImagePath)) {
                throw new RuntimeException('The profile image could not be stored.');
            }
        }

        $oldProfileImagePath = null;

        try {
            DB::transaction(function () use ($user, $data, $profileImagePath, &$oldProfileImagePath): void {
                $user->name = $data['name'];
                $user->email = filled($data['email'] ?? null) ? strtolower(trim((string) $data['email'])) : null;
                $user->mobile = filled($data['mobile'] ?? null) ? trim((string) $data['mobile']) : null;

                if ($user->email === null && $user->mobile === null) {
                    throw ValidationException::withMessages([
                        'email' => ['Enter an email or mobile number.'],
                    ]);
                }

                $user->save();

                $profile = $user->profile()->firstOrCreate([], [
                    'profile_type' => 'member',
                    'display_name' => $user->name,
                ]);
                $profile->display_name = $user->name;

                if ($profileImagePath !== null) {
                    $oldProfileImagePath = $profile->profile_image;
                    $profile->profile_image = $profileImagePath;
                }

                $profile->save();
                $this->audit->log('auth.profile_updated', $user, $user);
            });
        } catch (Throwable $exception) {
            if ($profileImagePath !== null) {
                Storage::disk('public')->delete($profileImagePath);
            }

            throw $exception;
        }

        if ($oldProfileImagePath !== null && $oldProfileImagePath !== $profileImagePath) {
            Storage::disk('public')->delete($oldProfileImagePath);
        }

        return $user->load(['profile', 'buyerProfile', 'sellerProfile']);
    }

    private function challenge(User $user): array
    {
        $email = (string) $user->email;
        $name = $user->name;
        $code = $this->otp->issue($email);

        dispatch(function () use ($email, $name, $code) {
            app(OtpService::class)->deliver($email, $name, $code);
        })->afterResponse();

        $payload = ['email' => $email];

        if (app()->runningUnitTests()) {
            $payload['otp'] = $code;
        }

        return $payload;
    }

    private function initializeMarketplaceMember(User $user, string $name): void
    {
        $user->profile()->updateOrCreate([], [
            'profile_type' => 'member',
            'display_name' => $name,
        ]);
        $user->buyerProfile()->firstOrCreate([], [
            'investor_type' => 'individual',
            'verification_status' => VerificationStatus::Pending,
        ]);
        $user->sellerProfile()->firstOrCreate([], [
            'seller_type' => 'owner',
            'verification_status' => VerificationStatus::Pending,
        ]);
    }
}
