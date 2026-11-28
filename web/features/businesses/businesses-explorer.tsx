"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { ErrorBanner } from "@/components/error-banner";
import { useSession } from "@/features/auth/use-session";
import { ListingCard } from "@/features/listings/listing-card";
import { marketplace } from "@/features/marketplace/api";

const listingSegments = [
  { id: "all", label: "All businesses" },
  { id: "saved", label: "Saved" },
  { id: "interested", label: "My Interests" },
] as const;

type ListingSegment = (typeof listingSegments)[number]["id"];

export function BusinessesExplorer({
  title = "Businesses for sale",
  description = "Search and filter the live marketplace.",
  basePath = "/businesses",
  showFilters = true,
  compactCards = false,
}: {
  title?: string;
  description?: string | null;
  basePath?: string;
  showFilters?: boolean;
  compactCards?: boolean;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const session = useSession();
  const [segment, setSegment] = useState<ListingSegment>("all");
  const query = params.toString();
  const listings = useQuery({
    queryKey: ["listings", query],
    queryFn: ({ signal }) =>
      marketplace.listings(query ? `?${query}` : "", signal),
    placeholderData: keepPreviousData,
  });
  const industries = useQuery({
    queryKey: ["industries"],
    queryFn: marketplace.industries,
    enabled: showFilters,
  });
  const companyTypes = useQuery({
    queryKey: ["company-types"],
    queryFn: marketplace.companyTypes,
    enabled: showFilters,
  });
  const locations = useQuery({
    queryKey: ["cities"],
    queryFn: () => marketplace.locations("city"),
    enabled: showFilters,
  });
  const favorites = useQuery({
    queryKey: ["favorites"],
    queryFn: marketplace.favorites,
    enabled: Boolean(session.data && segment === "saved"),
  });
  const interests = useQuery({
    queryKey: ["interests"],
    queryFn: marketplace.interests,
    enabled: Boolean(session.data && segment === "interested"),
  });
  const toggleFavorite = useMutation({
    mutationFn: ({ id, saved }: { id: string; saved: boolean }) =>
      saved ? marketplace.unfavorite(id) : marketplace.favorite(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["favorites"] }),
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = new URLSearchParams();

    for (const [key, value] of form.entries()) {
      if (typeof value === "string" && value.trim() !== "") {
        next.set(key, value.trim());
      }
    }

    router.push(next.size > 0 ? `${basePath}?${next.toString()}` : basePath);
  }

  const page = Number(params.get("page") ?? "1");
  const lastPage = listings.data?.meta?.last_page ?? 1;
  const favoriteIds = new Set(
    favorites.data?.map((listing) => listing.id) ?? [],
  );
  const visibleListings =
    segment === "saved"
      ? (favorites.data ?? [])
      : segment === "interested"
        ? (interests.data ?? []).flatMap((interest) =>
            interest.listing ? [interest.listing] : [],
          )
        : (listings.data?.data ?? []);
  const segmentReady =
    segment === "all"
      ? listings.isSuccess
      : segment === "saved"
        ? favorites.isSuccess
        : interests.isSuccess;

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E5E7EB] pb-4">
        <h1 className="text-3xl font-semibold">{title}</h1>
        {description && (
          <p className="mt-2 text-sm text-zinc-600">{description}</p>
        )}
      </div>
      {showFilters ? (
        <form
          key={params.toString()}
          onSubmit={onSubmit}
          className="grid gap-3 rounded-lg border border-zinc-200 bg-white p-4 md:grid-cols-4"
        >
          <input
            name="keyword"
            defaultValue={params.get("keyword") ?? ""}
            placeholder="Keyword"
            className="rounded-md border border-zinc-300 px-3 py-2"
          />
          <select
            name="industry"
            defaultValue={params.get("industry") ?? ""}
            className="rounded-md border border-zinc-300 px-3 py-2"
          >
            <option value="">All industries</option>
            {industries.data?.map((industry) => (
              <option key={industry.id} value={industry.slug}>
                {industry.name}
              </option>
            ))}
          </select>
          <select
            name="city"
            defaultValue={params.get("city") ?? ""}
            className="rounded-md border border-zinc-300 px-3 py-2"
          >
            <option value="">All cities</option>
            {locations.data?.map((city) => (
              <option key={city.id} value={city.name}>
                {city.name}
              </option>
            ))}
          </select>
          <select
            name="company_type"
            defaultValue={params.get("company_type") ?? ""}
            className="rounded-md border border-zinc-300 px-3 py-2"
          >
            <option value="">All company types</option>
            {companyTypes.data?.map((companyType) => (
              <option key={companyType.type} value={companyType.type}>
                {companyType.name}
              </option>
            ))}
          </select>
          <select
            name="sort"
            defaultValue={params.get("sort") ?? "newest"}
            className="rounded-md border border-zinc-300 px-3 py-2"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
          <input
            name="min_price"
            defaultValue={params.get("min_price") ?? ""}
            placeholder="Min price (paise)"
            className="rounded-md border border-zinc-300 px-3 py-2"
          />
          <input
            name="max_price"
            defaultValue={params.get("max_price") ?? ""}
            placeholder="Max price (paise)"
            className="rounded-md border border-zinc-300 px-3 py-2"
          />
          <input
            name="business_type"
            defaultValue={params.get("business_type") ?? ""}
            placeholder="Business type"
            className="rounded-md border border-zinc-300 px-3 py-2"
          />
          <button
            className="rounded-md bg-zinc-900 px-4 py-2 text-white"
            type="submit"
          >
            Apply filters
          </button>
        </form>
      ) : null}
      <div
        role="tablist"
        aria-label="Business listings"
        className="grid grid-cols-3 border-b border-[#DDE3EA]"
      >
        {listingSegments.map(({ id, label }, index) => (
          <button
            key={id}
            type="button"
            id={`business-tab-${id}`}
            role="tab"
            aria-selected={segment === id}
            aria-controls="businesses-tabpanel"
            tabIndex={segment === id ? 0 : -1}
            className={`-mb-px min-h-12 border-b-2 px-2 py-3 text-center text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0B4FA8] sm:text-sm ${
              segment === id
                ? "border-[#0B4FA8] text-[#0B4FA8]"
                : "border-transparent text-zinc-600 hover:text-[#0B4FA8]"
            }`}
            onClick={() => setSegment(id)}
            onKeyDown={(event) => {
              const nextIndex =
                event.key === "ArrowRight"
                  ? (index + 1) % listingSegments.length
                  : event.key === "ArrowLeft"
                    ? (index - 1 + listingSegments.length) %
                      listingSegments.length
                    : event.key === "Home"
                      ? 0
                      : event.key === "End"
                        ? listingSegments.length - 1
                        : null;

              if (nextIndex === null) return;
              event.preventDefault();
              const nextSegment = listingSegments[nextIndex];
              setSegment(nextSegment.id);
              document
                .getElementById(`business-tab-${nextSegment.id}`)
                ?.focus();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <section
        id="businesses-tabpanel"
        role="tabpanel"
        aria-labelledby={`business-tab-${segment}`}
        tabIndex={0}
        className="space-y-6 focus-visible:outline-2 focus-visible:outline-[#0B4FA8]"
      >
        <ErrorBanner
          error={
            listings.error ??
            (showFilters
              ? (industries.error ?? companyTypes.error ?? locations.error)
              : null) ??
            (segment === "saved" ? favorites.error : null) ??
            (segment === "interested" ? interests.error : null) ??
            toggleFavorite.error
          }
        />
        {segment !== "all" && !session.data ? (
          <p className="rounded-lg border border-zinc-200 bg-white p-4 text-sm text-zinc-600">
            <Link
              className="font-medium text-[#0B4FA8] underline"
              href="/login"
            >
              Sign in
            </Link>{" "}
            to see your {segment === "saved" ? "saved listings" : "interests"}.
          </p>
        ) : null}
        <div className="grid gap-4 md:grid-cols-2">
          {visibleListings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              compact={compactCards}
              saved={favoriteIds.has(listing.id)}
              onToggleSave={
                session.data
                  ? () =>
                      toggleFavorite.mutate({
                        id: listing.id,
                        saved: favoriteIds.has(listing.id),
                      })
                  : undefined
              }
            />
          ))}
        </div>
        {segmentReady &&
        visibleListings.length === 0 &&
        (segment === "all" || session.data) ? (
          <p>
            {segment === "saved"
              ? "No saved businesses yet."
              : segment === "interested"
                ? "No interests yet."
                : "No listings match these filters."}
          </p>
        ) : null}
        {segment === "all" ? (
          <div className="flex items-center gap-3 text-sm">
            <button
              type="button"
              className="rounded-md border border-zinc-300 px-3 py-1 disabled:opacity-40"
              disabled={page <= 1}
              onClick={() => {
                const next = new URLSearchParams(params.toString());
                next.set("page", String(page - 1));
                router.push(`${basePath}?${next.toString()}`);
              }}
            >
              Previous
            </button>
            <span>
              Page {listings.data?.meta?.current_page ?? page} of {lastPage}
            </span>
            <button
              type="button"
              className="rounded-md border border-zinc-300 px-3 py-1 disabled:opacity-40"
              disabled={page >= lastPage}
              onClick={() => {
                const next = new URLSearchParams(params.toString());
                next.set("page", String(page + 1));
                router.push(`${basePath}?${next.toString()}`);
              }}
            >
              Next
            </button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
