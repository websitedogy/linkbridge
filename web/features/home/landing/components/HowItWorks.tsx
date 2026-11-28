"use client";

import { useState } from "react";
import { buySteps, sellSteps } from "../data";

type Side = "buy" | "sell";

export default function HowItWorks() {
  const [side, setSide] = useState<Side>("buy");
  const steps = side === "buy" ? buySteps : sellSteps;

  return (
    <section id="how" className="bg-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-28">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-4xl font-semibold sm:text-5xl">
            Four steps from listing to payout.
          </h2>
          <p className="mt-4 max-w-md text-lg text-harbor-600">
            The path is short on both sides, and the money moves only when both
            sides are satisfied.
          </p>

          <div
            role="tablist"
            aria-label="Show steps for"
            className="mt-8 inline-flex rounded-full bg-mist-100 p-1"
          >
            {(["buy", "sell"] as Side[]).map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={side === s}
                aria-controls="steps-panel"
                onClick={() => setSide(s)}
                className={`rounded-full px-6 py-2.5 font-semibold transition-colors ${
                  side === s
                    ? "bg-harbor-900 text-white"
                    : "text-harbor-600 hover:text-harbor-900"
                }`}
              >
                {s === "buy" ? "Buying" : "Selling"}
              </button>
            ))}
          </div>
        </div>

        <ol id="steps-panel" role="tabpanel" className="relative">
          <span
            aria-hidden="true"
            className="absolute bottom-6 left-[1.4rem] top-6 w-px bg-mist-300"
          />
          {steps.map((s, i) => (
            <li
              key={`${side}-${s.title}`}
              className="relative flex gap-6 pb-10 last:pb-0 sm:gap-8"
            >
              <span className="relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-span-600 font-display text-lg font-semibold text-white ring-8 ring-white">
                {i + 1}
              </span>
              <div className="pt-1.5">
                <h3 className="text-2xl font-semibold">{s.title}</h3>
                <p className="mt-2 max-w-lg text-harbor-600">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
