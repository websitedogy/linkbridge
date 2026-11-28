"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ErrorBanner } from "@/components/error-banner";
import { ListingCard } from "@/features/listings/listing-card";
import { marketplace } from "@/features/marketplace/api";

export default function MyAdsPage() {
  const listings = useQuery({
    queryKey: ["seller-listings"],
    queryFn: marketplace.sellerListings,
  });
  const items = listings.data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">My ads</h1>
          <p className="mt-1 text-sm text-zinc-600">Manage companies you have listed.</p>
        </div>
        <Link href="/sell" className="rounded-md bg-zinc-900 px-4 py-2 text-sm text-white">
          Sell a company
        </Link>
      </div>
      <ErrorBanner error={listings.error} />
      {items.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((listing) => (
            <div key={listing.id} className="space-y-2">
              <ListingCard listing={listing} />
              <Link className="text-sm font-medium underline" href={`/seller/listings/${listing.id}/edit`}>
                Edit listing
              </Link>
            </div>
          ))}
        </div>
      ) : listings.isSuccess ? (
        <section className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center">
          <h2 className="text-xl font-semibold">No companies posted yet</h2>
          <p className="mt-2 text-sm text-zinc-600">
            Add company details and create a listing to show it in the marketplace.
          </p>
          <Link href="/sell" className="mt-5 inline-flex rounded-md bg-zinc-900 px-4 py-2 text-sm text-white">
            Sell a company
          </Link>
        </section>
      ) : null}
    </div>
  );
}
