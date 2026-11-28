"use client";

import Link from "next/link";
import { Building2, MapPin, Plus, ShieldCheck } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { ErrorBanner } from "@/components/error-banner";
import { useSession } from "@/features/auth/use-session";
import {
  marketplace,
  type RegistrySubmission,
} from "@/features/marketplace/api";

export function SellHub() {
  const session = useSession();
  const userId = session.data?.id;
  const submissions = useQuery({
    queryKey: ["registry-submissions", userId],
    queryFn: marketplace.registrySubmissions,
    enabled: Boolean(userId),
  });

  if (session.isLoading) {
    return (
      <div className="flex justify-center py-16">
        <div className="size-8 rounded-full border-2 border-[#087F32] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!session.data) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#EAF6EC] text-[#076B2C]">
          <Building2 size={24} />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[#0F172A]">
          Sell on LinksBridge
        </h1>
        <p className="mt-2 text-sm text-[#64748B]">
          Sign in to view your submitted entities, complete listing setup, and reach verified buyers.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#087F32] px-6 text-sm font-semibold text-white shadow-xs transition hover:bg-[#076B2C]"
        >
          Sign in to Account
        </Link>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Premium Header */}
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF6EC] px-3 py-1 text-xs font-bold text-[#076B2C]">
            <ShieldCheck size={13} />
            Verified Seller Hub
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            Sell &amp; Manage Companies
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Track MCA verification approvals, set up business listings, and manage marketplace deals.
          </p>
        </div>
        <Link
          href="/cin-verify"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#087F32] px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#076B2C]"
        >
          <Plus size={16} />
          <span>Verify New Entity</span>
        </Link>
      </div>

      <ErrorBanner error={submissions.error} />

      {/* Submissions Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-5 w-1 rounded-full bg-[#087F32]" />
            <h2 className="text-lg font-bold text-[#0F172A]">
              Your Registered Entities
            </h2>
          </div>
          {submissions.data?.length ? (
            <span className="text-xs font-semibold text-[#64748B]">
              {submissions.data.length}{" "}
              {submissions.data.length === 1 ? "Company" : "Companies"}
            </span>
          ) : null}
        </div>

        {submissions.isLoading ? (
          <div className="flex justify-center py-10">
            <div className="size-8 rounded-full border-2 border-[#087F32] border-t-transparent animate-spin" />
          </div>
        ) : submissions.data?.length ? (
          <ul className="space-y-3">
            {submissions.data.map((item) => (
              <SubmissionRow
                key={item.id}
                item={item}
                profileImageUrl={
                  session.data.profile?.profile_image_url ?? null
                }
                profileName={session.data.name}
              />
            ))}
          </ul>
        ) : submissions.isSuccess ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-8 text-center sm:p-12">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-[#EAF6EC] text-[#076B2C]">
              <Building2 size={28} />
            </div>
            <h3 className="mt-4 text-base font-bold text-[#0F172A]">
              No entities submitted yet
            </h3>
            <p className="mt-1.5 max-w-sm text-xs text-[#64748B]">
              Authenticate your MCA Registry CIN to onboard your registered entity and unlock verified listing setup.
            </p>
            <Link
              href="/cin-verify"
              className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl bg-[#087F32] px-5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#076B2C]"
            >
              Verify MCA Registry CIN
            </Link>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function SubmissionRow({
  item,
  profileImageUrl,
  profileName,
}: {
  item: RegistrySubmission;
  profileImageUrl: string | null;
  profileName: string;
}) {
  const setupStatus = item.setup_submission?.status.toUpperCase();
  const canSetUp =
    item.status === "APPROVED" &&
    (!item.setup_submission || setupStatus === "REJECTED");
  const listingSlug = item.setup_submission?.listing_slug;
  const canViewListing = setupStatus === "APPROVED" && Boolean(listingSlug);
  const status =
    setupStatus === "PENDING"
      ? "Pending"
      : setupStatus === "APPROVED"
        ? canViewListing
          ? "Live"
          : "Approved"
        : setupStatus === "REJECTED"
          ? "Rejected"
          : formatStatus(item.status);

  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs transition hover:border-[#CBD5E1] hover:shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex min-w-0 items-start gap-3.5">
        <ProfileAvatar name={profileName} imageUrl={profileImageUrl} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p
              className="truncate text-base font-bold text-[#0F172A]"
              title={item.company_name}
            >
              {item.company_name}
            </p>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${statusClass(status)}`}
            >
              {status}
            </span>
          </div>
          <p
            className="mt-1 flex items-center gap-1.5 text-xs text-[#64748B]"
            title={item.location}
          >
            <MapPin size={13} className="shrink-0 text-[#94A3B8]" aria-hidden="true" />
            <span className="truncate">{item.location}</span>
          </p>
          {item.cin ? (
            <p className="mt-1 text-[11px] font-medium text-[#94A3B8]">
              CIN: <span className="font-mono text-[#475569]">{item.cin}</span>
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-center">
        {canSetUp ? (
          <Link
            href={`/seller/setup/${item.id}`}
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl bg-[#087F32] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#076B2C]"
            aria-label={`${item.setup_submission ? "Update" : "Set up"} ${item.company_name} listing`}
          >
            {item.setup_submission ? "Update Setup" : "Setup Listing"}
          </Link>
        ) : canViewListing ? (
          <Link
            href={`/businesses/${listingSlug}`}
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl border border-[#087F32] bg-[#EAF6EC] px-4 py-2 text-xs font-semibold text-[#076B2C] transition hover:bg-[#d8eedb]"
            aria-label={`View ${item.company_name} listing`}
          >
            View Listing
          </Link>
        ) : null}
      </div>
    </li>
  );
}

function ProfileAvatar({
  name,
  imageUrl,
}: {
  name: string;
  imageUrl: string | null;
}) {
  return (
    <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#E8EEF9] text-base font-bold text-[#1E3A8A] shadow-xs">
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={`${name} profile`}
          className="h-full w-full object-cover"
        />
      ) : (
        initials(name)
      )}
    </span>
  );
}

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "A"
  );
}

function formatStatus(status: string) {
  return (
    status
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase()) || "Pending"
  );
}

function statusClass(status: string) {
  if (status === "Approved" || status === "Live") {
    return "bg-[#EAF6EC] text-[#076B2C] border border-[#076B2C]/20";
  }
  if (status === "Rejected") {
    return "bg-[#FEECEC] text-[#B91C1C] border border-[#B91C1C]/20";
  }
  return "bg-[#FEF9C3] text-[#854D0E] border border-[#854D0E]/20";
}
