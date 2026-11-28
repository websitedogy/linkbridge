"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ErrorBanner } from "@/components/error-banner";
import { marketplace } from "@/features/marketplace/api";
import { formatMoney } from "@/lib/format";

export default function Listings() {
  const listings = useQuery({
    queryKey: ["homepage-fresh-listings"],
    queryFn: () => marketplace.listings("?per_page=5&sort=newest"),
    staleTime: 30_000,
  });
  const freshListings = listings.data?.data.slice(0, 5) ?? [];

  return (
    <section
      id="listings"
      className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28"
    >
      <h2 className="max-w-xl text-4xl font-semibold sm:text-5xl">
        Fresh listings from verified sellers.
      </h2>

      {listings.error ? (
        <div className="mt-8">
          <ErrorBanner error={listings.error} />
        </div>
      ) : null}

      {listings.isPending ? (
        <p className="py-10 text-center text-harbor-600" role="status">
          Loading fresh listings…
        </p>
      ) : null}

      {listings.isSuccess && freshListings.length === 0 ? (
        <p className="py-10 text-center text-harbor-600">
          There are no fresh listings to show right now.
        </p>
      ) : null}

      {freshListings.length > 0 ? (
        <ul className="mt-8 divide-y divide-mist-200 border-y border-mist-200">
          {freshListings.map((listing) => {
            const companyName = listing.company.public_name || listing.title;

            return (
              <li
                key={listing.id}
                className="grid items-center gap-x-6 gap-y-3 py-5 sm:grid-cols-[72px_1fr_auto] sm:py-6 lg:grid-cols-[72px_1.6fr_1fr_auto]"
              >
                <span className="hidden h-[72px] w-[72px] place-items-center rounded-2xl bg-mist-100 text-2xl font-semibold text-harbor-900 sm:grid">
                  {companyName.trim().charAt(0).toUpperCase() || "L"}
                </span>

                <div className="min-w-0">
                  <h3 className="text-xl font-semibold leading-snug">
                    <Link
                      href={`/businesses/${listing.slug}`}
                      className="transition-colors hover:text-span-700"
                    >
                      {listing.title}
                    </Link>
                  </h3>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.95rem] text-harbor-600">
                    <span>{companyName}</span>
                    {listing.company.industry ? (
                      <span>{listing.company.industry}</span>
                    ) : null}
                    {listing.company.city ? (
                      <span>{listing.company.city}</span>
                    ) : null}
                  </p>
                </div>

                <p className="hidden text-sm text-harbor-600 lg:block">
                  {listing.short_description}
                </p>

                <p className="font-display text-xl font-semibold tracking-tight sm:text-right">
                  {formatMoney(listing.asking_price, listing.currency)}
                </p>
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}
