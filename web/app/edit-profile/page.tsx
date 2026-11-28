"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useEffect, useState } from "react";
import { ErrorBanner } from "@/components/error-banner";
import { useSession } from "@/features/auth/use-session";
import { marketplace } from "@/features/marketplace/api";

export default function EditProfilePage() {
  const session = useSession();

  if (session.isLoading) return <p>Loading profile…</p>;
  if (!session.data) {
    return (
      <div className="mx-auto max-w-lg space-y-3 rounded-lg border border-zinc-200 bg-white p-6">
        <p>Sign in again to edit your account.</p>
        <ErrorBanner error={session.error} />
      </div>
    );
  }

  return <EditProfileForm user={session.data} />;
}

function EditProfileForm({ user }: { user: NonNullable<ReturnType<typeof useSession>["data"]> }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(user.name);
  const [mobile, setMobile] = useState(user.mobile ?? "");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState(
    user.profile?.profile_image_url ?? null,
  );
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (profileImagePreview?.startsWith("blob:")) {
      return () => URL.revokeObjectURL(profileImagePreview);
    }
  }, [profileImagePreview]);

  const update = useMutation({
    mutationFn: () =>
      marketplace.updateProfile({
        name: name.trim(),
        email: user.email,
        mobile: mobile.trim(),
        ...(password
          ? {
              current_password: currentPassword,
              password,
              password_confirmation: confirmation,
            }
          : {}),
      }, profileImage ?? undefined),
    onSuccess: async (updatedUser) => {
      setNotice("Profile updated.");
      setProfileImage(null);
      setProfileImagePreview(updatedUser.profile?.profile_image_url ?? null);
      setCurrentPassword("");
      setPassword("");
      setConfirmation("");
      await queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    update.mutate();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto max-w-lg space-y-4 rounded-lg border border-zinc-200 bg-white p-6"
    >
      <h1 className="text-2xl font-semibold">Edit profile</h1>
      <p className="text-sm text-zinc-600">Update the details from your account.</p>
      <div className="flex items-center gap-4 rounded-lg bg-[#F7F8F6] p-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8EEF9] text-xl font-semibold text-[#0B2E71]">
          {profileImagePreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profileImagePreview}
              alt={`${user.name} profile preview`}
              className="h-full w-full object-cover"
            />
          ) : (
            initials(user.name)
          )}
        </div>
        <label className="block text-sm">
          Profile photo
          <input
            className="mt-1 block w-full text-sm"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0] ?? null;
              setProfileImage(file);
              setProfileImagePreview(
                file
                  ? URL.createObjectURL(file)
                  : (user.profile?.profile_image_url ?? null),
              );
            }}
          />
          <span className="mt-1 block text-xs text-zinc-500">
            JPG, PNG, or WebP, up to 5 MB.
          </span>
        </label>
      </div>
      <label className="block text-sm">
        Full name
        <input
          className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
      </label>
      <label className="block text-sm">
        Mobile number
        <input
          className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2"
          type="tel"
          value={mobile}
          onChange={(event) => setMobile(event.target.value)}
          required
        />
      </label>
      <div className="space-y-3 border-t border-zinc-200 pt-4">
        <div>
          <h2 className="font-semibold">Update password</h2>
          <p className="mt-1 text-xs text-zinc-600">
            Leave these blank if you only want to change your name or contact.
          </p>
        </div>
        <label className="block text-sm">
          Current password
          <input
            className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            required={password.length > 0}
          />
        </label>
        <label className="block text-sm">
          New password
          <input
            className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <label className="block text-sm">
          Confirm new password
          <input
            className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2"
            type="password"
            autoComplete="new-password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            required={password.length > 0}
          />
        </label>
        {password && confirmation !== password ? (
          <p className="text-sm text-red-700">Passwords do not match.</p>
        ) : null}
      </div>
      {notice ? <p className="text-sm text-green-700">{notice}</p> : null}
      <ErrorBanner error={update.error} />
      <button
        className="w-full rounded-md bg-zinc-900 px-4 py-2 text-white disabled:opacity-60"
        type="submit"
        disabled={
          update.isPending ||
          !name.trim() ||
          !mobile.trim() ||
          (password.length > 0 && (!currentPassword || confirmation !== password))
        }
      >
        {update.isPending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}

function initials(name: string) {
  const letters = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  return letters.toUpperCase() || "A";
}
