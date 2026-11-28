import { BadgeCheck, MapPin, ShieldCheck } from "lucide-react";

/**
 * The hero's one orchestrated moment: the bridge draws itself between a
 * seller and a buyer, a node travels across, and the deal is marked as matched.
 */
export default function BridgeVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[640px]" aria-hidden="true">
      <svg
        viewBox="0 0 600 300"
        className="block w-full overflow-visible"
        fill="none"
      >
        {/* water lines */}
        <path
          d="M0 286 H600"
          stroke="#d0d9e0"
          strokeWidth="1.5"
          strokeDasharray="2 9"
          strokeLinecap="round"
        />
        {/* deck */}
        <path
          d="M20 250 H580"
          stroke="#0d2236"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* piers */}
        <path
          d="M60 250 V280 M540 250 V280"
          stroke="#0d2236"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* hangers */}
        {[130, 190, 250, 300, 350, 410, 470].map((x) => {
          const t = (x - 60) / 480;
          const y = 250 - 4 * 160 * t * (1 - t) * 0.9;
          return (
            <path
              key={x}
              d={`M${x} 250 V${Math.max(y, 100) + 12}`}
              stroke="#c3ced6"
              strokeWidth="1.5"
            />
          );
        })}
        {/* the arch */}
        <path
          className="bridge-path animate-draw"
          d="M 60 250 C 160 40, 440 40, 540 250"
          stroke="#087F32"
          strokeWidth="7"
          strokeLinecap="round"
        />
        {/* the travelling node */}
        <circle
          className="bridge-dot"
          r="9"
          fill="#0B923B"
          stroke="#fff"
          strokeWidth="3"
        />
      </svg>

      <div className="match-chip animate-pop absolute left-1/2 top-[6%] -translate-x-1/2 whitespace-nowrap rounded-full border border-span-100 bg-white px-4 py-2 shadow-[0_10px_30px_-12px_rgba(13,34,54,0.35)]">
        <span className="flex items-center gap-2 text-sm font-semibold text-harbor-900">
          <ShieldCheck size={17} className="text-span-600" />
          Matched. ₹4,80,000 held in escrow
        </span>
      </div>

      <div className="-mt-1 grid grid-cols-2 gap-3 sm:gap-5">
        <div className="rounded-2xl border border-mist-200 bg-white p-4 shadow-[0_18px_40px_-26px_rgba(13,34,54,0.45)] sm:p-5">
          <p className="text-sm font-medium text-harbor-600">Seller</p>
          <p className="mt-1 font-display text-lg font-semibold leading-tight sm:text-xl">
            CNC lathe, 3-axis, 2021
          </p>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-harbor-600">
            <MapPin size={15} /> Coimbatore
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-span-700">
            <BadgeCheck size={15} /> ID and bank verified
          </p>
        </div>
        <div className="rounded-2xl border border-mist-200 bg-white p-4 shadow-[0_18px_40px_-26px_rgba(13,34,54,0.45)] sm:p-5">
          <p className="text-sm font-medium text-harbor-600">Buyer request</p>
          <p className="mt-1 font-display text-lg font-semibold leading-tight sm:text-xl">
            Lathe under ₹5 lakh
          </p>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-harbor-600">
            <MapPin size={15} /> Within 500 km
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-span-700">
            <BadgeCheck size={15} /> Payment pre-approved
          </p>
        </div>
      </div>
    </div>
  );
}
