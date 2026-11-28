import { BadgeCheck, Lock, PackageCheck, ScanSearch } from "lucide-react";

const stages = [
  { label: "Held", note: "Buyer pays into escrow", icon: Lock, state: "done" },
  {
    label: "Delivered",
    note: "Goods reach the buyer",
    icon: PackageCheck,
    state: "done",
  },
  {
    label: "Released",
    note: "Seller receives payment",
    icon: BadgeCheck,
    state: "next",
  },
] as const;

const safeguards = [
  {
    icon: ScanSearch,
    title: "Every seller is checked",
    body: "ID, bank account and business registration are verified before a first listing goes live.",
  },
  {
    icon: Lock,
    title: "Payment is held, not sent",
    body: "The seller sees that funds are secured. They get the money only after you approve the delivery.",
  },
  {
    icon: PackageCheck,
    title: "Disputes get a human",
    body: "If the goods are not as described, our team reviews photos and chat history within 48 hours.",
  },
];

export default function Escrow() {
  return (
    <section
      id="escrow"
      className="border-y border-[#E5EBF2] bg-[#F4F7FB] text-[#152B4A]"
    >
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
          <div className="max-w-2xl">
            <p className="mb-4 inline-flex rounded-full bg-[#E7F4EA] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#087F32]">
              Protected transactions
            </p>
            <h2 className="text-4xl font-semibold leading-tight tracking-tight text-[#0B2E71] sm:text-5xl">
              Your money stays on the bridge until the deal is done.
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-8 text-[#53647A]">
              Strangers can trade safely because neither side has to go first.
              LinkBridge holds the payment and releases it only when delivery is
              confirmed.
            </p>
          </div>

          <div className="rounded-3xl border border-[#E0E7F0] bg-white p-5 shadow-[0_20px_55px_rgba(11,46,113,0.09)] sm:p-8">
            <p className="text-sm font-semibold tracking-wide text-[#52647B]">
              Deal 20481 <span className="px-1 text-[#A7B3C2]">·</span> CNC
              lathe <span className="px-1 text-[#A7B3C2]">·</span> ₹4,80,000
            </p>
            <ol className="mt-6 grid gap-3 sm:grid-cols-3">
              {stages.map((s) => (
                <li
                  key={s.label}
                  className="rounded-2xl border border-[#E8EDF3] bg-[#F8FAFC] p-4"
                >
                  <span
                    className={`grid h-12 w-12 place-items-center rounded-full ${
                      s.state === "done"
                        ? "bg-[#E7F4EA] text-[#087F32]"
                        : "border border-dashed border-[#B8C5D4] text-[#65758B]"
                    }`}
                  >
                    <s.icon size={22} strokeWidth={1.8} />
                  </span>
                  <p className="mt-4 font-display text-lg font-semibold text-[#132D51]">
                    {s.label}
                  </p>
                  <p className="mt-1 text-sm leading-5 text-[#65758B]">
                    {s.note}
                  </p>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex items-center justify-between gap-3 text-xs font-semibold text-[#65758B]">
              <span>Transaction progress</span>
              <span className="text-[#087F32]">2 of 3 steps complete</span>
            </div>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-[#E8EDF3]"
              role="progressbar"
              aria-label="Transaction progress"
              aria-valuemin={0}
              aria-valuemax={3}
              aria-valuenow={2}
            >
              <div className="h-full w-2/3 rounded-full bg-beacon-500" />
            </div>
          </div>
        </div>

        <ul className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3">
          {safeguards.map((s) => (
            <li
              key={s.title}
              className="rounded-2xl border border-[#E0E7F0] bg-white p-6 shadow-[0_8px_24px_rgba(11,46,113,0.05)] transition-shadow duration-200 hover:shadow-[0_14px_32px_rgba(11,46,113,0.1)]"
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#E7F4EA] text-[#087F32]">
                <s.icon size={25} strokeWidth={1.7} />
              </span>
              <h3 className="mt-5 text-xl font-semibold text-[#0B2E71]">
                {s.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#53647A]">{s.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
