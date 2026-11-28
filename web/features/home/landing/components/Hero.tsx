"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Handshake,
  Search,
  ShieldCheck,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import { marketplace } from "@/features/marketplace/api";

type Mode = "buy" | "sell";

const benefits = [
  {
    title: "Verified Listings",
    description: "Vetted businesses and owners",
    icon: ShieldCheck,
    color: "text-[#087F32]",
  },
  {
    title: "Secure Transactions",
    description: "Confidential and compliant",
    icon: Handshake,
    color: "text-[#42B900]",
  },
  {
    title: "Growth Opportunities",
    description: "Expand or exit with value",
    icon: TrendingUp,
    color: "text-[#087F32]",
  },
  {
    title: "Expert Support",
    description: "End-to-end deal assistance",
    icon: UsersRound,
    color: "text-[#0B4FA8]",
  },
];

export default function Hero() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("buy");
  const homepage = useQuery({
    queryKey: ["homepage"],
    queryFn: marketplace.homepage,
    staleTime: 0,
    refetchOnMount: "always",
  });
  const industries = useQuery({
    queryKey: ["industries"],
    queryFn: marketplace.industries,
  });
  const locations = useQuery({
    queryKey: ["home-locations"],
    queryFn: () => marketplace.locations("city"),
  });
  const published = homepage.data;
  const title =
    published?.title ?? "Buy & Sell Companies with Confidence";
  const paragraph =
    published?.paragraph ??
    "LinkBridge connects business buyers and sellers on a trusted, secure, and growth-focused platform.";
  const confidenceIndex = title.lastIndexOf("Confidence");

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "sell") {
      router.push("/sale");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    for (const [key, value] of formData.entries()) {
      if (typeof value === "string" && value.trim()) {
        params.set(key, value.trim());
      }
    }
    router.push(params.size ? `/buy?${params.toString()}` : "/buy");
  }

  return (
    <section id="top" className="bg-white">
      <div className="relative overflow-hidden bg-[#062B60] text-white">
        <div
          className="absolute inset-y-0 right-0 hidden w-[60%] lg:block"
          style={{
            maskImage: "linear-gradient(90deg, transparent 0%, #000 32%)",
            WebkitMaskImage:
              "linear-gradient(90deg, transparent 0%, #000 32%)",
          }}
        >
          <Image
            src="/hero.png"
            alt="Business partners shaking hands in front of a growing city"
            fill
            priority
            sizes="64vw"
            className="object-cover object-center"
          />
        </div>

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-8 lg:min-h-[428px] lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-0 lg:py-0">
          <div className="relative z-10 max-w-[500px]">
            <p className="inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white">
              The Company Marketplace
            </p>
            <h1 className="mt-4 max-w-[490px] text-[clamp(2.7rem,5vw,3.625rem)] font-bold leading-[1.05] tracking-tight text-white">
              {title === "Buy & Sell Companies with Confidence" ? (
                <>
                  <span className="block">Buy &amp; Sell</span>
                  <span className="block">Companies with</span>
                  <span className="block text-[#74E000]">Confidence</span>
                </>
              ) : confidenceIndex >= 0 ? (
                <>
                  {title.slice(0, confidenceIndex)}
                  <span className="text-[#74E000]">Confidence</span>
                  {title.slice(confidenceIndex + "Confidence".length)}
                </>
              ) : (
                title
              )}
            </h1>
            <p className="mt-4 max-w-[430px] text-base leading-6 text-white/90 sm:text-[17px] sm:leading-7">
              {paragraph}
            </p>
            {homepage.isError ? (
              <p className="mt-3 text-sm text-amber-200" role="status">
                Homepage settings could not be loaded. Showing the default
                content.
              </p>
            ) : null}
          </div>

          <div className="relative mx-auto aspect-[16/9] w-full max-w-[680px] overflow-hidden rounded-xl lg:hidden">
            <Image
              src="/hero.png"
              alt="Business partners shaking hands in front of a growing city"
              fill
              priority
              sizes="(max-width: 1023px) 100vw, 0px"
              className="object-cover object-center"
            />
          </div>
          <div aria-hidden="true" className="hidden min-h-[428px] lg:block" />
        </div>
      </div>

      <div className="relative z-10 mx-auto -mt-2 max-w-6xl px-4 sm:px-6 lg:-mt-10">
        <form
          id="sell"
          onSubmit={search}
          className="rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_12px_30px_rgba(13,34,54,0.12)] sm:p-4"
        >
          <div
            role="tablist"
            aria-label="I want to"
            className="grid max-w-[370px] grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
          >
            {(["buy", "sell"] as Mode[]).map((currentMode) => (
              <button
                key={currentMode}
                type="button"
                role="tab"
                aria-selected={mode === currentMode}
                onClick={() => setMode(currentMode)}
                className={`min-h-10 rounded-lg px-3 text-sm font-semibold transition-colors ${
                  mode === currentMode
                    ? "bg-[#0B2E71] text-white"
                    : "text-slate-700 hover:bg-slate-200"
                }`}
              >
                {currentMode === "buy" ? "Buy a Company" : "Sell a Company"}
              </button>
            ))}
          </div>

          <div className="mt-2 grid gap-2 sm:grid-cols-[minmax(0,1fr)_180px_170px_auto]">
            <label className="relative flex min-h-11 min-w-0 items-center rounded-xl border border-slate-200 px-3 focus-within:border-[#0B4FA8]">
              <Search
                size={18}
                aria-hidden="true"
                className="mr-2 shrink-0 text-slate-500"
              />
              <span className="sr-only">Search listings</span>
              <input
                name="keyword"
                type="search"
                placeholder="Search by industry, location, or keywords..."
                className="h-full w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-slate-500"
              />
            </label>

            {mode === "buy" ? (
              <>
                <label className="flex min-h-11 items-center rounded-xl border border-slate-200 px-3">
                  <span className="sr-only">Industry</span>
                  <select
                    name="industry"
                    defaultValue=""
                    className="h-full w-full bg-transparent text-sm text-slate-800 outline-none"
                  >
                    <option value="">All Industries</option>
                    {industries.data?.map((industry) => (
                      <option key={industry.id} value={industry.slug}>
                        {industry.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex min-h-11 items-center rounded-xl border border-slate-200 px-3">
                  <span className="sr-only">Location</span>
                  <select
                    name="city"
                    defaultValue=""
                    className="h-full w-full bg-transparent text-sm text-slate-800 outline-none"
                  >
                    <option value="">All Locations</option>
                    {locations.data?.map((location) => (
                      <option key={location.id} value={location.name}>
                        {location.name}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            ) : null}

            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#16A900] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#128A00]"
            >
              <Search size={17} aria-hidden="true" />
              {mode === "buy" ? "Search" : "Create listing"}
            </button>
          </div>
          {mode === "buy" && (industries.isError || locations.isError) ? (
            <p className="mt-2 text-sm text-amber-800" role="status">
              Some filters could not be loaded. You can still search by keyword.
            </p>
          ) : null}
        </form>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:divide-x lg:divide-slate-200">
        {benefits.map(({ title: benefitTitle, description, icon: Icon, color }) => (
          <div
            key={benefitTitle}
            className="flex items-center gap-3 sm:px-4 first:sm:pl-0 last:sm:pr-0"
          >
            <Icon size={34} aria-hidden="true" className={`shrink-0 ${color}`} />
            <div>
              <h2 className="text-sm font-bold text-[#0B2E71]">
                {benefitTitle}
              </h2>
              <p className="mt-1 text-xs text-slate-600">{description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
