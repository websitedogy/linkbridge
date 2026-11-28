"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Bookmark,
  Briefcase,
  Check,
  ChevronDown,
  MapPin,
  Plus,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSession } from "@/features/auth/use-session";
import { marketplace } from "@/features/marketplace/api";

const navItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Marketplace", href: "/buy" },
  { label: "Sell Company", href: "/sale" },
  { label: "Registry CIN", href: "/cin-verify" },
  { label: "Deal Chats", href: "/chats" },
] as const;

export function SiteHeader() {
  return (
    <Suspense fallback={null}>
      <SiteHeaderContent />
    </Suspense>
  );
}

function SiteHeaderContent() {
  const session = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [locationOpen, setLocationOpen] = useState(false);
  const locationMenuRef = useRef<HTMLDivElement | null>(null);

  const selectedCity = searchParams.get("city") || "All in India";

  const cities = useQuery({
    queryKey: ["header-cities"],
    queryFn: () => marketplace.locations("city"),
    enabled: locationOpen,
  });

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

  function handleSelectCity(city: string) {
    setLocationOpen(false);
    if (city === "All in India") {
      router.push("/buy");
    } else {
      router.push(`/buy?city=${encodeURIComponent(city)}`);
    }
  }

  const homeHref = session.data ? "/dashboard" : "/";
  const userInitial =
    session.data?.name?.trim().charAt(0).toUpperCase() || "U";
  const userName = session.data?.name?.split(" ")[0] || "Account";

  return (
    <header className="sticky top-0 z-40 hidden border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md shadow-[0_2px_12px_rgba(15,23,42,0.03)] md:block">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Logo & Main Navigation */}
        <div className="flex items-center gap-6 lg:gap-8">
          <Link
            href={homeHref}
            className="flex shrink-0 items-center rounded-lg transition-transform hover:scale-[1.01] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#087F32]"
            aria-label="LinksBridge home"
          >
            <Image
              src="/linkbridge-brand.png"
              alt="LinksBridge"
              width={680}
              height={397}
              priority
              style={{ width: "auto" }}
              className="h-9 object-contain sm:h-10"
            />
          </Link>

          <nav
            aria-label="Main Navigation"
            className="hidden items-center gap-1 border-l border-[#E2E8F0] pl-6 lg:flex"
          >
            {navItems.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" &&
                  pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center rounded-xl px-3 py-1.5 text-[13px] font-semibold transition-all ${
                    active
                      ? "bg-[#EAF6EC] text-[#076B2C] shadow-xs"
                      : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Quick Actions, Location Filter, Profile */}
        <div className="flex items-center gap-2.5">
          {session.data ? (
            <>
              <Link
                href="/sale"
                className="hidden min-h-9 items-center gap-1.5 rounded-xl bg-[#087F32] px-3 text-xs font-semibold text-white shadow-xs transition hover:bg-[#076B2C] xl:inline-flex"
              >
                <Plus size={14} />
                <span>List Company</span>
              </Link>

              <Link
                href="/saved"
                className={`hidden min-h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors sm:inline-flex ${
                  pathname === "/saved"
                    ? "border-[#087F32] bg-[#EAF6EC] text-[#076B2C]"
                    : "border-[#E2E8F0] bg-white text-[#334155] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
                }`}
              >
                <Bookmark
                  size={14}
                  className={pathname === "/saved" ? "text-[#076B2C]" : "text-[#087F32]"}
                  aria-hidden="true"
                />
                <span>Saved</span>
              </Link>

              <Link
                href="/my-ads"
                className={`hidden min-h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors sm:inline-flex ${
                  pathname === "/my-ads"
                    ? "border-[#0B4FA8] bg-[#EFF6FF] text-[#0B4FA8]"
                    : "border-[#E2E8F0] bg-white text-[#334155] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
                }`}
              >
                <Briefcase
                  size={14}
                  className={pathname === "/my-ads" ? "text-[#0B4FA8]" : "text-[#0B4FA8]"}
                  aria-hidden="true"
                />
                <span>My Ads</span>
              </Link>
            </>
          ) : null}

          {/* Location Selector Dropdown */}
          <div className="relative" ref={locationMenuRef}>
            <button
              type="button"
              onClick={() => setLocationOpen((open) => !open)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#CBD5E1] hover:bg-white"
              aria-expanded={locationOpen}
            >
              <MapPin size={14} className="text-[#087F32]" aria-hidden="true" />
              <span className="max-w-[120px] truncate sm:max-w-[150px]">
                {selectedCity}
              </span>
              <ChevronDown
                size={14}
                className="text-[#64748B]"
                aria-hidden="true"
              />
            </button>

            {locationOpen ? (
              <div className="absolute top-full right-0 z-50 mt-2 max-h-72 w-64 overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-1.5 text-[#1F2937] shadow-xl">
                <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  Filter by city
                </p>
                <button
                  type="button"
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${
                    selectedCity === "All in India"
                      ? "bg-[#EAF6EC] text-[#076B2C]"
                      : "text-[#334155] hover:bg-[#F8FAFC]"
                  }`}
                  onClick={() => handleSelectCity("All in India")}
                >
                  <span>All in India</span>
                  {selectedCity === "All in India" ? (
                    <Check size={15} className="text-[#087F32]" />
                  ) : null}
                </button>
                {cities.isLoading ? (
                  <p className="px-3 py-2 text-xs text-[#6B7280]">
                    Loading cities…
                  </p>
                ) : null}
                {cities.data?.map((city) => {
                  const isSelected = selectedCity === city.name;
                  return (
                    <button
                      key={city.id}
                      type="button"
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                        isSelected
                          ? "bg-[#EAF6EC] font-semibold text-[#076B2C]"
                          : "text-[#334155] hover:bg-[#F8FAFC]"
                      }`}
                      onClick={() => handleSelectCity(city.name)}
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

          {/* User Auth Profile / Login Buttons */}
          {session.data ? (
            <Link
              href="/profile"
              aria-label="Open profile"
              className={`inline-flex min-h-9 items-center gap-2 rounded-xl border px-2.5 text-xs font-semibold transition-colors ${
                pathname === "/profile"
                  ? "border-[#087F32] bg-[#EAF6EC] text-[#076B2C]"
                  : "border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
              }`}
            >
              <span className="flex size-6 items-center justify-center rounded-full bg-[#0F3D2E] text-[11px] font-bold text-white">
                {userInitial}
              </span>
              <span className="max-w-[96px] truncate">{userName}</span>
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex min-h-9 items-center justify-center rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#0F172A] transition hover:bg-slate-50"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-9 items-center justify-center rounded-xl bg-[#087F32] px-3.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#076B2C]"
              >
                Create account
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
