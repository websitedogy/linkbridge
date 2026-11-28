"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ErrorBanner } from "@/components/error-banner";
import { useLogout, useSession } from "@/features/auth/use-session";

export default function ProfilePage() {
  const session = useSession();
  const logout = useLogout();
  const router = useRouter();
  const queryClient = useQueryClient();

  if (session.isLoading) {
    return <p>Loading profile…</p>;
  }

  if (session.isError || !session.data) {
    return <ErrorBanner error={session.error ?? new Error("Sign in to view your profile.")} />;
  }

  const user = session.data;

  return (
    <div className="mx-auto max-w-lg space-y-5 rounded-lg border border-zinc-200 bg-white p-6">
      <div className="text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#E8EEF9] text-2xl font-semibold text-[#0B2E71]">
          {user.profile?.profile_image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.profile.profile_image_url}
              alt={`${user.name} profile`}
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            initials(user.name)
          )}
        </div>
        <h1 className="mt-3 text-2xl font-semibold">Profile</h1>
        <p className="mt-1 text-sm text-zinc-600">{user.name}</p>
        <p className="text-sm text-zinc-500">Details from your account</p>
      </div>
      <ProfileField label="Full name" value={user.name} />
      <ProfileField label="Mobile" value={user.mobile || "—"} />
      <ProfileField label="Email" value={user.email || "—"} />
      <Link
        href="/edit-profile"
        className="block rounded-md border border-zinc-300 px-4 py-2 text-center font-medium"
      >
        Edit profile
      </Link>
      <button
        type="button"
        className="w-full rounded-md border border-red-200 px-4 py-2 font-medium text-red-700 disabled:opacity-60"
        disabled={logout.isPending}
        onClick={() =>
          logout.mutate(undefined, {
            onSuccess: async () => {
              await queryClient.invalidateQueries({ queryKey: ["me"] });
              router.push("/login");
            },
          })
        }
      >
        {logout.isPending ? "Signing out…" : "Sign out"}
      </button>
      <ErrorBanner error={logout.error} />
    </div>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-[#F7F8F6] px-4 py-3">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 break-words text-sm font-medium">{value}</p>
    </div>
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
