"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { use } from "react";
import { ErrorBanner } from "@/components/error-banner";
import { formatMoney } from "@/lib/format";
import { marketplace } from "@/features/marketplace/api";
import { RazorpayCheckoutButton } from "@/features/marketplace/razorpay-checkout-button";

export default function CheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const listing = useQuery({
    queryKey: ["listing", slug],
    queryFn: ({ signal }) => marketplace.listing(slug, signal),
  });

  if (listing.isLoading) return <p>Loading checkout…</p>;
  if (listing.isError || !listing.data)
    return <ErrorBanner error={listing.error} />;

  const item = listing.data;

  return (
    <main className="mx-auto max-w-3xl space-y-5">
      <Link
        href={`/businesses/${item.slug}`}
        className="text-sm font-medium text-[#0B4FA8]"
      >
        ← Back to listing
      </Link>
      <div>
        <h1 className="text-3xl font-semibold">Buy this business</h1>
        <p className="mt-2 text-sm text-[#536174]">
          Choose a payment percentage, review the amount due, then pay securely
          through Razorpay.
        </p>
      </div>
      <section className="rounded-2xl border border-[#E7EBF1] bg-white p-5">
        <h2 className="font-semibold">{item.title}</h2>
        <p className="mt-1 text-sm text-[#536174]">
          {item.company.public_name}
        </p>
        <p className="mt-2 text-sm text-[#536174]">
          {[
            item.company.company_type,
            item.company.industry,
            item.company.category,
            item.company.city,
            item.company.state,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <p className="mt-4 leading-7 text-[#536174]">
          {item.description || item.short_description}
        </p>
        <div className="mt-4 flex justify-between border-t border-[#E7EBF1] pt-4">
          <span>Asking price</span>
          <strong>{formatMoney(item.asking_price, item.currency)}</strong>
        </div>
      </section>
      {item.custom_details.length ? (
        <section className="space-y-3 rounded-2xl border border-[#E7EBF1] bg-white p-5">
          <h2 className="font-semibold">Business details</h2>
          <dl className="grid gap-4 sm:grid-cols-2">
            {item.custom_details.map((detail) => (
              <div key={detail.key}>
                <dt className="text-sm text-[#536174]">{detail.label}</dt>
                <dd className="mt-1 whitespace-pre-wrap">
                  {formatDetailValue(detail.value)}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
      <section className="space-y-3 rounded-2xl border border-[#E7EBF1] bg-white p-5">
        <h2 className="font-semibold">Pay securely with Razorpay</h2>
        <p className="text-sm text-[#536174]">
          You will confirm the payment in Razorpay Checkout. Payment processing
          uses the LinksBridge Razorpay account configured by the administrator.
          Business ownership transfer is handled separately.
        </p>
        <RazorpayCheckoutButton slug={item.slug} title={item.title} />
      </section>
    </main>
  );
}

function formatDetailValue(value: unknown): string {
  if (Array.isArray(value)) return value.map(formatDetailValue).join(", ");
  if (value && typeof value === "object") return JSON.stringify(value);
  return String(value ?? "");
}
