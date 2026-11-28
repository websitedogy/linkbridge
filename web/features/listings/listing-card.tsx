import Link from "next/link";
import { formatMoney, formatRange } from "@/lib/format";
import type { Listing } from "@/lib/types/marketplace";

export function ListingCard({
  listing,
  saved,
  onToggleSave,
  compact = false,
}: {
  listing: Listing;
  saved?: boolean;
  onToggleSave?: () => void;
  compact?: boolean;
}) {
  if (compact) {
    const companyName = listing.company.public_name || listing.title;

    return (
      <article className="flex flex-col gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-3 shadow-sm transition hover:border-[#0B4FA8] hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4">
        <Link
          href={`/businesses/${listing.slug}`}
          aria-label={`View ${companyName} details`}
          className="flex min-w-0 items-center gap-3 sm:flex-1 sm:gap-4"
        >
          <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8EEF9] text-lg font-semibold text-[#0B2E71] sm:size-14 sm:text-xl">
            {listing.seller_profile_image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={listing.seller_profile_image_url}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              companyName.trim().charAt(0).toUpperCase()
            )}
          </div>
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 block text-base leading-snug font-semibold text-[#0D2236] sm:text-lg">
              {companyName}
            </span>
            <span className="mt-1 block truncate text-xs text-[#64748B]">
              {[listing.company.industry, listing.company.city]
                .filter(Boolean)
                .join(" · ") || "Business for sale"}
            </span>
          </span>
        </Link>
        <div className="flex items-center justify-between gap-3 border-t border-[#EEF2F6] pt-3 sm:shrink-0 sm:justify-end sm:border-t-0 sm:pt-0">
          <span className="min-w-0">
            <span className="block text-[11px] font-medium tracking-wide text-[#718096] uppercase">
              Asking price
            </span>
            <span className="block truncate text-sm font-bold text-[#0D2236]">
              {formatMoney(listing.asking_price, listing.currency)}
            </span>
          </span>
          <Link
            href={`/buy/checkout/${listing.slug}`}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[#0B4FA8] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#093F88] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4FA8]"
          >
            Buy Now
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article className="flex h-full flex-col rounded-lg border border-zinc-200 bg-white p-5">
      <p className="text-xs uppercase tracking-wide text-zinc-500">
        {[listing.company.industry, listing.company.city].filter(Boolean).join(" · ") || "Business"}
      </p>
      <h2 className="mt-2 text-lg font-semibold">
        <Link href={`/businesses/${listing.slug}`}>{listing.title}</Link>
      </h2>
      <p className="mt-2 flex-1 text-sm text-zinc-600">{listing.short_description}</p>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-zinc-500">Asking price</dt>
          <dd className="font-medium">{formatMoney(listing.asking_price, listing.currency)}</dd>
        </div>
        <div>
          <dt className="text-zinc-500">Revenue</dt>
          <dd className="font-medium">{formatRange(listing.revenue_min, listing.revenue_max, listing.currency)}</dd>
        </div>
      </dl>
      <p className="mt-4 text-sm font-medium">{listing.company.public_name}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href={`/buy/checkout/${listing.slug}`}
          className="rounded-md bg-[#0B4FA8] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#093F88]"
        >
          Buy Now
        </Link>
        {onToggleSave ? (
          <button
            type="button"
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium"
            onClick={onToggleSave}
          >
            {saved ? "Saved" : "Save"}
          </button>
        ) : null}
      </div>
    </article>
  );
}
