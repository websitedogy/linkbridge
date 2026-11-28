"use client";

import { useQueries, useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BadgeCheck,
  Bookmark,
  Briefcase,
  Building,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Factory,
  Landmark,
  Leaf,
  MapPin,
  Search,
  ShieldCheck,
  Store,
  TrendingUp,
  User,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { ErrorBanner } from "@/components/error-banner";
import { useSession } from "@/features/auth/use-session";
import { marketplace } from "@/features/marketplace/api";
import { formatMoney, formatRange } from "@/lib/format";
import type { Listing } from "@/lib/types/marketplace";

const defaultCompanyTypes = [
  {
    name: "LLP",
    subtitle: "Limited Liability Partnership",
    type: "llp",
    icon: Building2,
    tone: "bg-[#EEF2FF] text-[#1E3A8A]",
  },
  {
    name: "Pvt Ltd",
    subtitle: "Private Limited Company",
    type: "pvt-ltd",
    icon: Factory,
    tone: "bg-[#EAF6EC] text-[#087F32]",
  },
  {
    name: "OPC",
    subtitle: "One Person Company",
    type: "opc",
    icon: Briefcase,
    tone: "bg-[#ECFDF5] text-[#047857]",
  },
  {
    name: "Section 8",
    subtitle: "Non-Profit Entity",
    type: "section-8",
    icon: ShieldCheck,
    tone: "bg-[#F1F5F9] text-[#0F172A]",
  },
  {
    name: "Nidhi Company",
    subtitle: "Mutual Benefit NBFC",
    type: "nidhi",
    icon: Landmark,
    tone: "bg-[#EAF6EC] text-[#087F32]",
  },
  {
    name: "Producer Company",
    subtitle: "Agri & Co-op Entity",
    type: "producer",
    icon: Leaf,
    tone: "bg-[#EFF6FF] text-[#0B4FA8]",
  },
] as const;

const fallbackTones = [
  "bg-[#EAF6EC] text-[#087F32]",
  "bg-[#ECFDF5] text-[#047857]",
  "bg-[#EEF2FF] text-[#1E3A8A]",
  "bg-[#F1F5F9] text-[#0F172A]",
];

type HeroSlide = {
  id: string;
  step: string;
  tabLabel: string;
  kicker: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  cardBadge: string;
  cardHeadline: string;
  cardCaption: string;
};

const slides: readonly HeroSlide[] = [
  {
    id: "buy",
    step: "01",
    tabLabel: "Buy Companies",
    kicker: "MARKETPLACE · ACQUIRE",
    title: "Acquire verified Indian companies with clarity",
    subtitle:
      "Compare asking valuations, revenue ranges, legal structures, and regional footprints across vetted corporate listings.",
    image: "/carousel/buy-companies.jpg",
    imageAlt: "Modern glass corporate headquarters in a sunlit Indian business district",
    primaryCta: { label: "Explore Marketplace", href: "/buy" },
    secondaryCta: { label: "Saved Deals", href: "/saved" },
    cardBadge: "Verified Deal Feed",
    cardHeadline: "Pvt Ltd, LLP, OPC & Specialist Entities",
    cardCaption: "Transparent asking price & annual revenue bands",
  },
  {
    id: "sell",
    step: "02",
    tabLabel: "Sell Company",
    kicker: "SELLER HUB · LIST & EXIT",
    title: "Present your business to qualified acquirers",
    subtitle:
      "Publish your entity profile, financial disclosures, and asking price in one structured feed built for serious buyers.",
    image: "/carousel/sell-company.jpg",
    imageAlt: "Founders and corporate advisors reviewing valuation charts in a sunlit boardroom",
    primaryCta: { label: "List a Company", href: "/sale" },
    secondaryCta: { label: "Manage My Ads", href: "/my-ads" },
    cardBadge: "Seller Pipeline",
    cardHeadline: "Guided Company Listing & Valuation",
    cardCaption: "Receive direct buyer inquiries in your Deal Room",
  },
  {
    id: "cin",
    step: "03",
    tabLabel: "Registry CIN",
    kicker: "TRUST & COMPLIANCE · CIN",
    title: "Verify MCA Registry CIN before you transact",
    subtitle:
      "Authenticate incorporated company details and director contact credentials to unlock verified listing setup.",
    image: "/carousel/registry-cin.jpg",
    imageAlt: "Corporate compliance documents with embossed silver seal on a marble executive desk",
    primaryCta: { label: "Verify Registry CIN", href: "/cin-verify" },
    secondaryCta: { label: "CIN Lookup", href: "/cin-lookup" },
    cardBadge: "Registry Compliance",
    cardHeadline: "CIN & Director Identity Verification",
    cardCaption: "Seamless approval into company setup workflow",
  },
  {
    id: "chat",
    step: "04",
    tabLabel: "Deal Room",
    kicker: "DIRECT DEAL ROOM · CLOSE",
    title: "Negotiate privately and close on clear milestones",
    subtitle:
      "Message verified counterparties in real time, track submitted buyer interests, and complete structured checkouts.",
    image: "/carousel/deal-room.jpg",
    imageAlt: "Two executives shaking hands in a sunlit glass conference room",
    primaryCta: { label: "Open Deal Chats", href: "/chats" },
    secondaryCta: { label: "My Interests", href: "/interests" },
    cardBadge: "Private Deal Room",
    cardHeadline: "Real-Time Chat & Milestone Checkout",
    cardCaption: "Direct owner messaging with protected transactions",
  },
];

const buyerSlides = [
  {
    kicker: "BUSINESSES FOR SALE",
    title: "Companies for sale",
    subtitle: "Browse LLP, Pvt Ltd, OPC and more in one marketplace.",
  },
  {
    kicker: "VERIFIED LISTINGS",
    title: "Serious buyers, ready sellers",
    subtitle: "Compare price, revenue, and location before you enquire.",
  },
  {
    kicker: "ONE MARKETPLACE",
    title: "Sell your company",
    subtitle: "Post company details and reach buyers on the same feed.",
  },
];

const buyerCompanyTypes = [
  {
    id: "llp",
    label: "LLP",
    icon: Building2,
    color: "#1E3A8A",
    background: "#E8EEF9",
    defaultCount: 2,
  },
  {
    id: "pvt-ltd",
    label: "Pvt Ltd",
    icon: Briefcase,
    color: "#0F766E",
    background: "#E6F6F3",
    defaultCount: 2,
  },
  {
    id: "opc",
    label: "OPC",
    icon: Building,
    color: "#C2410C",
    background: "#FFF1E8",
    defaultCount: 2,
  },
  {
    id: "section-8",
    label: "Section 8",
    icon: ShieldCheck,
    color: "#6D28D9",
    background: "#F3E8FF",
    defaultCount: 2,
  },
  {
    id: "nidhi",
    label: "Nidhi Company",
    icon: Landmark,
    color: "#B91C1C",
    background: "#FEECEC",
    defaultCount: 1,
  },
  {
    id: "producer",
    label: "Producer Co...",
    icon: Factory,
    color: "#0369A1",
    background: "#E7F5FC",
    defaultCount: 2,
  },
];

export default function DashboardPage() {
  const session = useSession();
  const router = useRouter();
  const [heroPage, setHeroPage] = useState(0);
  const [mobileHeroPage, setMobileHeroPage] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState("All in India");
  const [locationOpen, setLocationOpen] = useState(false);
  const [mobileLocationOpen, setMobileLocationOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const touchStartX = useRef<number | null>(null);
  const mobileTouchStartX = useRef<number | null>(null);
  const locationMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileLocationMenuRef = useRef<HTMLDivElement | null>(null);

  const cityQuery =
    selectedLocation !== "All in India"
      ? `&city=${encodeURIComponent(selectedLocation)}`
      : "";

  const listings = useQuery({
    queryKey: ["dashboard-listings", selectedLocation],
    queryFn: ({ signal }) =>
      marketplace.listings(`?per_page=20&sort=newest${cityQuery}`, signal),
    enabled: Boolean(session.data),
  });
  const companyTypesQuery = useQuery({
    queryKey: ["company-types"],
    queryFn: marketplace.companyTypes,
    enabled: Boolean(session.data),
  });
  const cities = useQuery({
    queryKey: ["dashboard-cities"],
    queryFn: () => marketplace.locations("city"),
    enabled: Boolean(session.data) && (locationOpen || mobileLocationOpen),
  });

  useEffect(() => {
    if (carouselPaused) return;
    const timer = window.setInterval(() => {
      setHeroPage((current) => (current + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [carouselPaused]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMobileHeroPage((curr) => (curr + 1) % buyerSlides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!locationOpen) return;
    function handlePointerDown(event: MouseEvent) {
      if (
        locationMenuRef.current &&
        !locationMenuRef.current.contains(event.target as Node)
      ) {
        setLocationOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setLocationOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [locationOpen]);

  useEffect(() => {
    if (!mobileLocationOpen) return;
    function handlePointerDown(event: MouseEvent) {
      if (
        mobileLocationMenuRef.current &&
        !mobileLocationMenuRef.current.contains(event.target as Node)
      ) {
        setMobileLocationOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileLocationOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileLocationOpen]);

  const companyTypes =
    companyTypesQuery.data?.map((item, index) => {
      const standard = defaultCompanyTypes.find(
        (type) => type.type === item.type,
      );
      return {
        name: standard?.name ?? item.name,
        subtitle: standard?.subtitle ?? "Registered Entity",
        type: item.type,
        icon: standard?.icon ?? Building2,
        tone: standard?.tone ?? fallbackTones[index % fallbackTones.length],
      };
    }) ?? [...defaultCompanyTypes];

  const companyTypeCounts = useQueries({
    queries: companyTypes.map((type) => ({
      queryKey: ["dashboard-company-type-count", type.type],
      queryFn: ({ signal }) =>
        marketplace.listings(
          `?company_type=${encodeURIComponent(type.type)}&per_page=1`,
          signal,
        ),
      enabled: Boolean(session.data),
    })),
  });

  if (!session.isLoading && (session.isError || !session.data)) {
    return (
      <div className="mx-auto max-w-[430px] px-4 py-10">
        {session.error ? <ErrorBanner error={session.error} /> : null}
        <section className="mt-5 rounded-2xl border border-[#E5E7EB] bg-white p-6 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-[#1A1F1C]">
            Sign in to view your dashboard
          </h1>
          <p className="mt-2 text-sm text-[#6B7280]">
            Access verified company listings, CIN tools, and deal conversations.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#087F32] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#076B2C]"
          >
            Log in
          </Link>
        </section>
      </div>
    );
  }

  const listingsData = listings.data?.data ?? [];
  const totalLiveCount = listings.data?.meta?.total ?? listingsData.length;
  const featuredCount = listingsData.length >= 3 ? 3 : 2;
  const featuredListings = listingsData.slice(0, featuredCount);
  const recentListings = listingsData.slice(featuredCount);
  const currentSlide = slides[heroPage];
  const userInitial =
    session.data?.name?.trim().charAt(0).toUpperCase() || "L";
  const buyHref =
    selectedLocation !== "All in India"
      ? `/buy?city=${encodeURIComponent(selectedLocation)}`
      : "/buy";

  function changeHero(direction: number) {
    setHeroPage(
      (current) => (current + direction + slides.length) % slides.length,
    );
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (searchKeyword.trim()) params.set("keyword", searchKeyword.trim());
    if (selectedLocation !== "All in India") {
      params.set("city", selectedLocation);
    }
    const query = params.toString();
    router.push(query ? `/buy?${query}` : "/buy");
  }

  return (
    <div className="min-h-full bg-[#F7F9FB] text-[#0F172A]">
      {/* Mobile App View (Exact Match to Flutter Buyer Dashboard Screen) */}
      <div className="bg-[#F7F8F6] pb-24 md:hidden">
        {/* Blue Hero Header (#153C83) */}
        <div className="bg-[#153C83] px-4 pt-3 pb-4 text-white">
          {/* Top Bar: Profile Icon & Location Picker */}
          <div className="flex items-center justify-between">
            <Link
              href="/profile"
              className="flex size-10 items-center justify-center rounded-full bg-white/14 text-white transition active:bg-white/25"
              aria-label="Profile"
            >
              <User size={20} strokeWidth={2} />
            </Link>

            <div className="relative" ref={mobileLocationMenuRef}>
              <button
                type="button"
                onClick={() => setMobileLocationOpen((prev) => !prev)}
                className="flex items-center gap-1.5 py-1 text-sm font-bold text-white transition active:opacity-80"
                aria-expanded={mobileLocationOpen}
              >
                <MapPin size={18} className="text-white" />
                <span className="max-w-[180px] truncate">
                  {selectedLocation}
                </span>
                <ChevronDown size={16} className="text-white" />
              </button>

              {mobileLocationOpen ? (
                <div className="absolute top-full right-0 z-50 mt-2 max-h-72 w-64 overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-1.5 text-[#1F2937] shadow-2xl">
                  <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Filter by city
                  </p>
                  <button
                    type="button"
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${
                      selectedLocation === "All in India"
                        ? "bg-[#EAF6EC] text-[#076B2C]"
                        : "text-[#334155] hover:bg-[#F8FAFC]"
                    }`}
                    onClick={() => {
                      setSelectedLocation("All in India");
                      setMobileLocationOpen(false);
                    }}
                  >
                    <span>All in India</span>
                    {selectedLocation === "All in India" ? (
                      <Check size={15} className="text-[#087F32]" />
                    ) : null}
                  </button>
                  {cities.isLoading ? (
                    <p className="px-3 py-2 text-xs text-[#6B7280]">
                      Loading cities…
                    </p>
                  ) : null}
                  {cities.data?.map((city) => {
                    const isSelected = selectedLocation === city.name;
                    return (
                      <button
                        key={city.id}
                        type="button"
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                          isSelected
                            ? "bg-[#EAF6EC] font-medium text-[#076B2C]"
                            : "text-[#334155] hover:bg-[#F8FAFC]"
                        }`}
                        onClick={() => {
                          setSelectedLocation(city.name);
                          setMobileLocationOpen(false);
                        }}
                      >
                        <span className="truncate">{city.name}</span>
                        {isSelected ? (
                          <Check size={15} className="shrink-0 text-[#087F32]" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>

          {/* Carousel Slide */}
          <div
            className="mt-4 min-h-[110px] select-none"
            onTouchStart={(e) => {
              mobileTouchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const start = mobileTouchStartX.current;
              const end = e.changedTouches[0]?.clientX;
              mobileTouchStartX.current = null;
              if (start === null || end === undefined) return;
              if (start - end > 40) {
                setMobileHeroPage((curr) => (curr + 1) % buyerSlides.length);
              } else if (end - start > 40) {
                setMobileHeroPage(
                  (curr) => (curr - 1 + buyerSlides.length) % buyerSlides.length,
                );
              }
            }}
          >
            <p className="text-[11px] font-bold tracking-[0.7px] text-white/80 uppercase">
              {buyerSlides[mobileHeroPage].kicker}
            </p>
            <h1 className="mt-1.5 text-2xl font-bold leading-tight text-white">
              {buyerSlides[mobileHeroPage].title}
            </h1>
            <p className="mt-1.5 text-xs text-white/90 leading-relaxed">
              {buyerSlides[mobileHeroPage].subtitle}
            </p>
          </div>

          {/* Dots Indicator */}
          <div className="mt-3 flex items-center justify-center gap-1.5">
            {buyerSlides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setMobileHeroPage(i)}
                aria-label={`Slide ${i + 1}`}
                className={`transition-all ${
                  i === mobileHeroPage
                    ? "h-1.5 w-4 rounded-full bg-white"
                    : "size-1.5 rounded-full bg-white/45"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Body Content */}
        <div className="px-4 pt-4 space-y-5">
          {/* Company types Section */}
          <section>
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-lg font-bold text-[#1A1F1C]">
                Company types
              </h2>
              <Link
                href={buyHref}
                className="text-xs font-semibold text-[#1D4ED8] hover:underline"
              >
                View All
              </Link>
            </div>

            {/* 6 Grid Cards */}
            <div className="grid grid-cols-2 gap-3">
              {buyerCompanyTypes.map((item, idx) => {
                const Icon = item.icon;
                const countQueryData =
                  companyTypeCounts[idx]?.data?.meta?.total;
                const count = countQueryData ?? item.defaultCount;
                const countText = count === 1 ? "1 for sale" : `${count} for sale`;

                return (
                  <Link
                    key={item.id}
                    href={`/buy?company_type=${encodeURIComponent(item.id)}`}
                    className="flex items-center gap-2.5 rounded-2xl border border-slate-100 bg-white p-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition active:scale-[0.98]"
                  >
                    <div
                      className="flex size-10 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: item.background,
                        color: item.color,
                      }}
                    >
                      <Icon size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#1A1F1C]">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#6B7280]">
                        {countText}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Loading / Listings Section */}
          {listings.isLoading ? (
            <div className="flex justify-center py-10">
              <div className="size-8 rounded-full border-2 border-[#1F4D3A] border-t-transparent animate-spin" />
            </div>
          ) : listings.isError ? (
            <div className="flex items-center justify-between rounded-xl bg-red-50 p-3 text-xs text-red-700">
              <span>Could not load companies. Check your connection and try again.</span>
              <button
                type="button"
                onClick={() => listings.refetch()}
                className="font-bold underline"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {featuredListings.length > 0 ? (
                <section>
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-base font-bold text-[#1A1F1C]">
                      Featured Companies
                    </h3>
                    <Link
                      href={buyHref}
                      className="text-xs font-semibold text-[#1D4ED8]"
                    >
                      View All
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {featuredListings.map((item) => {
                      const coverImage =
                        item.media?.find((m) => m.is_primary)?.url ||
                        item.media?.[0]?.url;
                      return (
                        <Link
                          key={item.id}
                          href={`/businesses/${item.slug || item.id}`}
                          className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition active:scale-[0.98]"
                        >
                          <div className="relative h-24 w-full bg-slate-100">
                            {coverImage ? (
                              <Image
                                src={coverImage}
                                alt={item.title}
                                fill
                                sizes="(max-width: 640px) 50vw, 200px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-slate-400">
                                <Building2 size={28} />
                              </div>
                            )}
                          </div>
                          <div className="p-2.5">
                            <p className="line-clamp-2 text-xs font-bold leading-snug text-[#1A1F1C]">
                              {item.company?.public_name || item.title}
                            </p>
                            <p className="mt-1 flex items-center gap-1 text-[11px] text-[#6B7280]">
                              <MapPin size={11} className="shrink-0" />
                              <span className="truncate">
                                {item.company?.city || "India"}
                              </span>
                            </p>
                            <p className="mt-1.5 text-xs font-bold text-[#087F32]">
                              {formatMoney(item.asking_price, item.currency)}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {recentListings.length > 0 ? (
                <section>
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-base font-bold text-[#1A1F1C]">
                      Recently Added
                    </h3>
                    <Link
                      href={buyHref}
                      className="text-xs font-semibold text-[#1D4ED8]"
                    >
                      View All
                    </Link>
                  </div>
                  <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-none">
                    {recentListings.map((item) => {
                      const coverImage =
                        item.media?.find((m) => m.is_primary)?.url ||
                        item.media?.[0]?.url;
                      return (
                        <Link
                          key={item.id}
                          href={`/businesses/${item.slug || item.id}`}
                          className="w-36 shrink-0 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition active:scale-[0.98]"
                        >
                          <div className="relative h-20 w-full bg-slate-100">
                            {coverImage ? (
                              <Image
                                src={coverImage}
                                alt={item.title}
                                fill
                                sizes="144px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-slate-400">
                                <Building2 size={24} />
                              </div>
                            )}
                          </div>
                          <div className="p-2">
                            <p className="line-clamp-2 text-[11px] font-bold leading-tight text-[#1A1F1C]">
                              {item.company?.public_name || item.title}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 text-[10px] text-[#6B7280]">
                              <MapPin size={10} className="shrink-0" />
                              <span className="truncate">
                                {item.company?.city || "India"}
                              </span>
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Desktop Dashboard View */}
      <div className="hidden md:block mx-auto max-w-6xl space-y-8 px-4 pt-6 pb-10 sm:px-6 md:space-y-10 md:px-8 md:pt-8 md:pb-14">
        {/* Editorial Photographic Hero Carousel */}
        <section
          aria-label="LinksBridge highlights carousel"
          className="overflow-hidden rounded-[26px] border border-[#E2E8F0] bg-white shadow-[0_14px_40px_rgba(15,23,42,0.06)]"
          onMouseEnter={() => setCarouselPaused(true)}
          onMouseLeave={() => setCarouselPaused(false)}
          onTouchStart={(event) => {
            touchStartX.current = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const start = touchStartX.current;
            const end = event.changedTouches[0]?.clientX;
            touchStartX.current = null;
            if (start === null || end === undefined) return;
            if (start - end > 40) changeHero(1);
            if (end - start > 40) changeHero(-1);
          }}
        >
          <div className="grid items-stretch lg:grid-cols-[1.02fr_1.18fr]">
            {/* Left Copy & Slide Navigation */}
            <div className="flex flex-col justify-between bg-white p-6 sm:p-8 lg:p-10">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-[#EAF6EC] px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-[#076B2C] uppercase">
                  <span className="size-1.5 rounded-full bg-[#087F32]" />
                  {currentSlide.kicker}
                </div>

                <h1 className="mt-4 font-[family-name:var(--font-display)] text-[26px] font-bold leading-[1.12] tracking-tight text-[#0F172A] sm:text-[32px] lg:text-[36px]">
                  {currentSlide.title}
                </h1>

                <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#475569] sm:text-[15px]">
                  {currentSlide.subtitle}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  <Link
                    href={
                      currentSlide.primaryCta.href === "/buy"
                        ? buyHref
                        : currentSlide.primaryCta.href
                    }
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#087F32] px-5 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(8,127,50,0.22)] transition-all hover:bg-[#076B2C] sm:text-sm"
                  >
                    {currentSlide.primaryCta.label}
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  <Link
                    href={currentSlide.secondaryCta.href}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC] sm:text-sm"
                  >
                    {currentSlide.secondaryCta.label}
                  </Link>
                </div>
              </div>

              {/* Carousel Step Tabs & Controls */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF2F6] pt-4">
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="tablist"
                  aria-label="Project sections carousel"
                >
                  {slides.map((slide, index) => {
                    const active = heroPage === index;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setHeroPage(index)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                          active
                            ? "bg-[#0F172A] text-white shadow-sm"
                            : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0] hover:text-[#0F172A]"
                        }`}
                      >
                        <span
                          className={`text-[10px] ${active ? "text-[#74E000]" : "text-[#94A3B8]"}`}
                        >
                          {slide.step}
                        </span>
                        <span>{slide.tabLabel}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Previous slide"
                    onClick={() => changeHero(-1)}
                    className="flex size-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#334155] transition-colors hover:bg-[#F1F5F9]"
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next slide"
                    onClick={() => changeHero(1)}
                    className="flex size-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#334155] transition-colors hover:bg-[#F1F5F9]"
                  >
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right High-Resolution Corporate Photography */}
            <div className="relative min-h-[230px] overflow-hidden bg-[#EEF2F6] sm:min-h-[290px] lg:min-h-[380px]">
              <Image
                key={currentSlide.image}
                src={currentSlide.image}
                alt={currentSlide.imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 620px"
                className="object-cover object-center transition-all duration-500"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/60 via-[#0F172A]/10 to-transparent"
              />

              {/* Subtle Floating Context Pill */}
              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3 sm:inset-x-5 sm:bottom-5">
                <div className="max-w-sm rounded-2xl border border-white/60 bg-white/92 px-4 py-3 shadow-lg backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF6EC] px-2 py-0.5 text-[10px] font-bold text-[#076B2C]">
                      <TrendingUp size={11} aria-hidden="true" />
                      {totalLiveCount} live{" "}
                      {totalLiveCount === 1 ? "listing" : "listings"}
                    </span>
                    <span className="text-[11px] font-semibold text-[#475569]">
                      {currentSlide.cardBadge}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-[#0F172A] sm:text-[13px]">
                    {currentSlide.cardHeadline}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#475569]">
                    {currentSlide.cardCaption}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Clean Unified Search & Quick Filter Strip */}
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-2.5 shadow-[0_6px_22px_rgba(15,23,42,0.04)] sm:p-3">
          <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-1 items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 focus-within:border-[#087F32] focus-within:bg-white"
            >
              <Search
                size={17}
                className="ml-2 shrink-0 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchKeyword}
                onChange={(event) => setSearchKeyword(event.target.value)}
                placeholder="Search companies by name, industry, CIN, or city..."
                aria-label="Search companies"
                className="min-w-0 flex-1 bg-transparent px-1 py-1.5 text-xs text-[#0F172A] outline-none placeholder:text-[#8290A3] sm:text-sm"
              />
              <button
                type="submit"
                className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B]"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-1.5 md:shrink-0">
              <Link
                href={buyHref}
                className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#CBD5E1] hover:bg-white"
              >
                All Listings
              </Link>
              <Link
                href="/sale"
                className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#CBD5E1] hover:bg-white"
              >
                Sell a Company
              </Link>
              <Link
                href="/cin-verify"
                className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#CBD5E1] hover:bg-white"
              >
                Verify CIN
              </Link>
            </div>
          </div>
        </section>

        {companyTypesQuery.error ? (
          <ErrorBanner error={companyTypesQuery.error} />
        ) : null}
        {listings.error ? <ErrorBanner error={listings.error} /> : null}

        {/* Browse by Company Structure */}
        <section>
          <SectionHeader
            title="Browse by Company Structure"
            subtitle="Explore live incorporated businesses categorized by legal entity type."
            href={buyHref}
          />
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {companyTypes.map((type, index) => {
              const Icon = type.icon;
              const count = companyTypeCounts[index]?.data?.meta?.total;
              const typeHref =
                selectedLocation !== "All in India"
                  ? `/buy?company_type=${encodeURIComponent(type.type)}&city=${encodeURIComponent(selectedLocation)}`
                  : `/buy?company_type=${encodeURIComponent(type.type)}`;

              return (
                <Link
                  key={type.type}
                  href={typeHref}
                  className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_12px_24px_rgba(15,23,42,0.07)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${type.tone}`}
                    >
                      <Icon size={19} aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-semibold text-[#475569] transition-colors group-hover:bg-[#EAF6EC] group-hover:text-[#076B2C]">
                      {count === undefined ? "—" : `${count} live`}
                    </span>
                  </div>
                  <div className="mt-3.5">
                    <p className="text-[13px] font-bold leading-snug text-[#0F172A]">
                      {type.name}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-[#64748B]">
                      {type.subtitle}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Featured & Recent Companies */}
        {listings.isLoading ? (
          <div className="grid gap-5 md:grid-cols-2">
            {[0, 1].map((skeleton) => (
              <div
                key={skeleton}
                className="h-72 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white p-5"
              >
                <div className="h-32 rounded-xl bg-[#F1F5F9]" />
                <div className="mt-4 h-4 w-2/3 rounded bg-[#F1F5F9]" />
                <div className="mt-2 h-3 w-1/2 rounded bg-[#F1F5F9]" />
              </div>
            ))}
          </div>
        ) : listings.isError ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
            <p className="text-sm text-[#475569]">
              Could not load companies right now. Check your connection and try
              again.
            </p>
            <button
              type="button"
              onClick={() => listings.refetch()}
              className="rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B]"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <section>
              <SectionHeader
                title="Featured Companies"
                subtitle={
                  selectedLocation === "All in India"
                    ? "Spotlight acquisitions with verified corporate profiles and financial metrics."
                    : `Showing featured companies in ${selectedLocation}.`
                }
                href={buyHref}
              />
              {featuredListings.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-6 py-10 text-center">
                  <Building2
                    size={28}
                    className="mx-auto text-[#94A3B8]"
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                    No companies found
                    {selectedLocation !== "All in India"
                      ? ` in ${selectedLocation}`
                      : " yet"}
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    {selectedLocation !== "All in India"
                      ? "Try switching back to All in India or browse the full marketplace."
                      : "Be the first to list a verified company on LinksBridge."}
                  </p>
                  <div className="mt-4 flex justify-center gap-2">
                    {selectedLocation !== "All in India" ? (
                      <button
                        type="button"
                        onClick={() => setSelectedLocation("All in India")}
                        className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                      >
                        Reset Location
                      </button>
                    ) : null}
                    <Link
                      href="/sale"
                      className="rounded-xl bg-[#087F32] px-4 py-2 text-xs font-semibold text-white hover:bg-[#076B2C]"
                    >
                      List a Company
                    </Link>
                  </div>
                </div>
              ) : (
                <div
                  className={`mt-4 grid gap-5 ${
                    featuredListings.length === 1
                      ? "grid-cols-1"
                      : featuredListings.length === 2
                        ? "grid-cols-1 md:grid-cols-2"
                        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                  }`}
                >
                  {featuredListings.map((listing) => (
                    <FeaturedCard key={listing.id} listing={listing} />
                  ))}
                </div>
              )}
            </section>

            {recentListings.length > 0 ? (
              <section>
                <SectionHeader
                  title="Recently Added Listings"
                  subtitle="Newly published corporate opportunities across India."
                  href={buyHref}
                />
                <div className="mt-4 flex snap-x gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-4">
                  {recentListings.map((listing) => (
                    <RecentCard key={listing.id} listing={listing} />
                  ))}
                </div>
              </section>
            ) : null}
          </>
        )}

        {/* Clean Institutional Assurance Card */}
        <section className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_4px_18px_rgba(15,23,42,0.04)]">
          <div className="flex flex-col justify-between gap-5 border-l-4 border-[#087F32] p-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#087F32]">
                LINKSBRIDGE DEAL STANDARD
              </p>
              <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-lg font-bold leading-snug text-[#0F172A] sm:text-xl">
                Ready to evaluate or list an incorporated company?
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#475569] sm:text-sm">
                Complete CIN registry verification, review financial disclosures,
                and negotiate directly in one structured workspace.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/cin-verify"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] sm:text-sm"
              >
                <ShieldCheck
                  size={16}
                  className="text-[#087F32]"
                  aria-hidden="true"
                />
                Verify CIN
              </Link>
              <Link
                href="/sale"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#087F32] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#076B2C] sm:text-sm"
              >
                Start Selling
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function SectionHeader({
  title,
  subtitle,
  href,
}: {
  title: string;
  subtitle: string;
  href: string;
}) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div className="min-w-0">
        <h2 className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-[#0F172A] sm:text-xl">
          {title}
        </h2>
        <p className="mt-0.5 text-xs text-[#64748B] sm:text-[13px]">
          {subtitle}
        </p>
      </div>
      <Link
        href={href}
        className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
      >
        View All
        <ArrowRight size={13} aria-hidden="true" />
      </Link>
    </div>
  );
}

function FeaturedCard({ listing }: { listing: Listing }) {
  const companyName = listing.company.public_name || listing.title;
  const location = [
    listing.company.city,
    listing.company.state,
    listing.company.country,
  ]
    .filter(Boolean)
    .join(", ");
  const typeBadge =
    listing.company.company_type ||
    listing.company.business_type ||
    listing.listing_type;

  return (
    <Link
      href={`/businesses/${listing.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_4px_16px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_14px_30px_rgba(15,23,42,0.08)]"
    >
      <ListingVisual
        listing={listing}
        companyName={companyName}
        badge={typeBadge}
        heightClass="h-36 sm:h-40"
      />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {listing.company.industry ? (
            <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#0F172A]">
              {listing.company.industry}
            </span>
          ) : null}
          {listing.company.founded_year ? (
            <span className="rounded-full bg-[#F8FAFC] px-2.5 py-0.5 text-[10px] font-semibold text-[#475569] ring-1 ring-[#E2E8F0]">
              Est. {listing.company.founded_year}
            </span>
          ) : null}
        </div>

        <h3 className="mt-3 line-clamp-2 text-[16px] font-bold leading-snug text-[#0F172A] transition-colors group-hover:text-[#087F32]">
          {companyName}
        </h3>

        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#64748B]">
          <MapPin
            size={13}
            className="shrink-0 text-[#087F32]"
            aria-hidden="true"
          />
          <span className="truncate">{location || "Location not specified"}</span>
        </p>

        {listing.short_description ? (
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#475569]">
            {listing.short_description}
          </p>
        ) : null}

        <div className="mt-auto pt-4">
          <dl className="grid grid-cols-2 gap-3 rounded-xl bg-[#F8FAFC] p-3 ring-1 ring-[#EEF2F6]">
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                Asking Price
              </dt>
              <dd className="mt-0.5 truncate text-sm font-bold text-[#0F172A]">
                {formatMoney(listing.asking_price, listing.currency)}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                Annual Revenue
              </dt>
              <dd className="mt-0.5 truncate text-sm font-bold text-[#087F32]">
                {formatRange(
                  listing.revenue_min,
                  listing.revenue_max,
                  listing.currency,
                )}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-3.5 flex items-center justify-between pt-1 text-xs font-semibold text-[#0F172A] group-hover:text-[#087F32]">
          <span>View Company Profile</span>
          <ArrowRight
            size={14}
            className="transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  );
}

function RecentCard({ listing }: { listing: Listing }) {
  const companyName = listing.company.public_name || listing.title;
  const location = [listing.company.city, listing.company.state]
    .filter(Boolean)
    .join(", ");

  return (
    <Link
      href={`/businesses/${listing.slug}`}
      className="group flex w-[235px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_3px_12px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-md sm:w-auto"
    >
      <ListingVisual
        listing={listing}
        companyName={companyName}
        badge={listing.company.company_type || listing.company.industry}
        heightClass="h-28"
      />
      <div className="flex flex-1 flex-col p-3.5">
        <p className="line-clamp-2 text-xs font-bold leading-snug text-[#0F172A] group-hover:text-[#087F32]">
          {companyName}
        </p>
        <p className="mt-1 flex items-center gap-1 text-[11px] text-[#64748B]">
          <MapPin size={12} className="shrink-0" aria-hidden="true" />
          <span className="truncate">{location || "India"}</span>
        </p>
        <div className="mt-auto pt-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
            Asking Price
          </p>
          <p className="mt-0.5 text-xs font-bold text-[#0F172A]">
            {formatMoney(listing.asking_price, listing.currency)}
          </p>
        </div>
      </div>
    </Link>
  );
}

function ListingVisual({
  listing,
  companyName,
  badge,
  heightClass,
}: {
  listing: Listing;
  companyName: string;
  badge: string | null | undefined;
  heightClass: string;
}) {
  const image =
    listing.media?.find((item) => item.is_primary)?.url ??
    listing.media?.[0]?.url;
  const initial = companyName.trim().charAt(0).toUpperCase() || "C";

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden border-b border-[#E2E8F0] ${heightClass} ${
        image
          ? "bg-[#F1F5F9]"
          : "bg-gradient-to-br from-[#F8FAFC] via-[#EEF2F6] to-[#EAF6EC]"
      }`}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt={companyName}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, #CBD5E1 1px, transparent 0)",
              backgroundSize: "16px 16px",
            }}
          />
          <div className="relative flex items-center justify-center">
            <span className="flex size-14 items-center justify-center rounded-2xl border border-[#DCE3EC] bg-white text-xl font-bold text-[#0F172A] shadow-sm">
              {initial}
            </span>
          </div>
        </>
      )}

      {badge ? (
        <span className="absolute top-3 left-3 rounded-full border border-[#E2E8F0] bg-white/95 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#0F172A] shadow-xs backdrop-blur-sm">
          {badge.replace(/-/g, " ")}
        </span>
      ) : null}

      <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#EAF6EC] px-2.5 py-0.5 text-[10px] font-bold text-[#076B2C] ring-1 ring-[#087F32]/15">
        <BadgeCheck size={11} aria-hidden="true" />
        Verified
      </span>
    </div>
  );
}
