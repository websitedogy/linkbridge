import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
} from "lucide-react";

export default function CallToAction() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:pb-28">
      <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
        {/* Buyer Card */}
        <div className="group relative flex flex-col justify-between overflow-hidden rounded-[2.25rem] border border-emerald-400/20 bg-gradient-to-br from-[#065e24] via-[#087f32] to-[#0a9b3d] p-8 text-white shadow-[0_20px_50px_rgba(8,127,50,0.18)] transition-all duration-300 hover:shadow-[0_24px_60px_rgba(8,127,50,0.26)] sm:p-12 lg:p-14">
          {/* Ambient Lighting Orbs */}
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-black/20 blur-2xl"
            aria-hidden="true"
          />

          {/* Decorative Background Geometry */}
          <svg
            className="pointer-events-none absolute -right-10 -bottom-10 h-72 w-72 text-white/[0.04]"
            viewBox="0 0 200 200"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="100" cy="100" r="90" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="100" cy="100" r="70" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="100" cy="100" r="50" stroke="currentColor" strokeWidth="1.5" />
          </svg>

          <div className="relative z-10">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-100 backdrop-blur-md">
              <Search className="h-3.5 w-3.5 text-emerald-200" />
              <span>For Buyers</span>
            </div>

            {/* Title & Description */}
            <h2 className="mt-6 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
              Looking for something?
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-emerald-50/85 sm:text-lg">
              Post a request in two minutes. Verified sellers send you offers,
              and you pick the best one.
            </p>

            {/* Trust Highlights */}
            <div className="mt-6 flex flex-wrap gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/15 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm">
                <Clock className="h-3.5 w-3.5 text-emerald-300" /> 2-min request
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/15 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" /> Verified sellers
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/15 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-emerald-300" /> Best offer picks
              </span>
            </div>
          </div>

          {/* Action Button */}
          <div className="relative z-10 mt-10">
            <Link
              href="/buy"
              className="group/btn inline-flex items-center justify-center gap-2.5 rounded-full bg-white px-8 py-4 text-base font-semibold text-[#076b2c] shadow-[0_10px_25px_rgba(0,0,0,0.12)] transition-all duration-300 hover:bg-emerald-50 hover:shadow-[0_14px_35px_rgba(0,0,0,0.2)] hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>Post a request</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Seller Card */}
        <div className="group relative flex flex-col justify-between overflow-hidden rounded-[2.25rem] border border-blue-400/20 bg-gradient-to-br from-[#072458] via-[#0b2e71] to-[#103a7a] p-8 text-white shadow-[0_20px_50px_rgba(11,46,113,0.22)] transition-all duration-300 hover:shadow-[0_24px_60px_rgba(11,46,113,0.32)] sm:p-12 lg:p-14">
          {/* Ambient Lighting Orbs */}
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-black/20 blur-2xl"
            aria-hidden="true"
          />

          {/* Decorative Background Geometry */}
          <svg
            className="pointer-events-none absolute -right-10 -bottom-10 h-72 w-72 text-white/[0.04]"
            viewBox="0 0 200 200"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="100" cy="100" r="90" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="100" cy="100" r="70" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="100" cy="100" r="50" stroke="currentColor" strokeWidth="1.5" />
          </svg>

          <div className="relative z-10">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-100 backdrop-blur-md">
              <Store className="h-3.5 w-3.5 text-blue-200" />
              <span>For Sellers</span>
            </div>

            {/* Title & Description */}
            <h2 className="mt-6 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
              Have something to sell?
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-blue-100/85 sm:text-lg">
              Create a free listing and reach buyers who have already been
              verified and pre-approved.
            </p>

            {/* Trust Highlights */}
            <div className="mt-6 flex flex-wrap gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/15 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm">
                <Tag className="h-3.5 w-3.5 text-blue-300" /> Free listings
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/15 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm">
                <ShieldCheck className="h-3.5 w-3.5 text-blue-300" /> Pre-approved buyers
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/15 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-blue-300" /> Escrow secured
              </span>
            </div>
          </div>

          {/* Action Button */}
          <div className="relative z-10 mt-10">
            <Link
              href="/sale"
              className="group/btn inline-flex items-center justify-center gap-2.5 rounded-full bg-white px-8 py-4 text-base font-semibold text-[#0b2e71] shadow-[0_10px_25px_rgba(0,0,0,0.12)] transition-all duration-300 hover:bg-blue-50 hover:shadow-[0_14px_35px_rgba(0,0,0,0.2)] hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>Create a listing</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
