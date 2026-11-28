"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ErrorBanner } from "@/components/error-banner";
import { ListingCard } from "@/features/listings/listing-card";
import { marketplace } from "@/features/marketplace/api";

type Tab = "saved" | "interested" | "inquiries";

const tabs: { id: Tab; label: string }[] = [
  { id: "saved", label: "Saved" },
  { id: "interested", label: "Interested" },
  { id: "inquiries", label: "Inquiries" },
];

export default function MyInterestsPage() {
  const [tab, setTab] = useState<Tab>("saved");
  const favorites = useQuery({
    queryKey: ["favorites"],
    queryFn: marketplace.favorites,
    enabled: tab === "saved",
  });
  const interests = useQuery({
    queryKey: ["interests"],
    queryFn: marketplace.interests,
    enabled: tab === "interested",
  });
  const inquiries = useQuery({
    queryKey: ["inquiries"],
    queryFn: marketplace.inquiries,
    enabled: tab === "inquiries",
  });

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-semibold">My Interests</h1>
      <div className="flex border-b border-zinc-200">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`flex-1 border-b-2 px-2 py-3 text-sm font-medium ${tab === item.id ? "border-[#0B4FA8] text-[#0B4FA8]" : "border-transparent text-zinc-500"}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {tab === "saved" ? (
        <>
          <ErrorBanner error={favorites.error} />
          {favorites.data?.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {favorites.data.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
            </div>
          ) : favorites.isSuccess ? <Empty message="No saved businesses yet." /> : null}
        </>
      ) : null}
      {tab === "interested" ? (
        <>
          <ErrorBanner error={interests.error} />
          {interests.data?.length ? (
            <ul className="space-y-3">
              {interests.data.map((interest) => (
                <li key={interest.id} className="rounded-lg border border-zinc-200 bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link href={interest.listing?.slug ? `/businesses/${interest.listing.slug}` : "/buy"} className="font-medium">
                      {interest.listing?.title ?? "Business listing"}
                    </Link>
                    <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs">{interest.status}</span>
                  </div>
                  {interest.message ? <p className="mt-2 text-sm text-zinc-600">{interest.message}</p> : null}
                </li>
              ))}
            </ul>
          ) : interests.isSuccess ? <Empty message="No interests yet. Open a listing to express interest." /> : null}
        </>
      ) : null}
      {tab === "inquiries" ? (
        <>
          <ErrorBanner error={inquiries.error} />
          {inquiries.data?.length ? (
            <ul className="space-y-3">
              {inquiries.data.map((inquiry) => (
                <li key={inquiry.id} className="rounded-lg border border-zinc-200 bg-white p-4">
                  {inquiry.listing?.slug ? (
                    <Link href={`/businesses/${inquiry.listing.slug}`} className="font-medium">
                      {inquiry.listing.title ?? inquiry.subject}
                    </Link>
                  ) : <p className="font-medium">{inquiry.subject}</p>}
                  <p className="mt-2 text-sm text-zinc-600">{inquiry.message}</p>
                  <p className="mt-2 text-xs text-zinc-500">{inquiry.status}</p>
                </li>
              ))}
            </ul>
          ) : inquiries.isSuccess ? <Empty message="No inquiries yet." /> : null}
        </>
      ) : null}
    </div>
  );
}

function Empty({ message }: { message: string }) {
  return <p className="rounded-lg border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-600">{message}</p>;
}
