"use client";

import Link from "next/link";
import { useState } from "react";

const pages = [
  {
    title: "Find the Right Business Opportunity",
    subtitle: "Explore verified businesses across industries and locations.",
    company: "Established IT Services Company",
  },
  {
    title: "Invest in Profitable Businesses",
    subtitle: "Compare asking price, revenue, and team size before you decide.",
    company: "Precision Engineering Company",
  },
  {
    title: "Reach Serious Buyers",
    subtitle: "List your business and connect with buyers who are ready to close.",
    company: "Established SaaS Platform",
  },
];

export default function OnboardingPage() {
  const [index, setIndex] = useState(0);
  const page = pages[index];

  return (
    <section className="mx-auto flex min-h-[65vh] max-w-xl flex-col rounded-2xl border border-[#E7EBF1] bg-white p-6 sm:p-8">
      <div className="flex justify-end">
        <Link href="/login" className="text-sm font-medium text-[#536174]">
          Skip
        </Link>
      </div>
      <div className="flex flex-1 flex-col justify-center">
        <p className="text-3xl font-semibold text-[#15243A]">{page.title}</p>
        <p className="mt-3 text-[#536174]">{page.subtitle}</p>
        <div className="mt-10 flex min-h-48 items-end rounded-2xl bg-[#EAF1FC] p-5">
          <div className="rounded-xl bg-white px-4 py-3 font-semibold text-[#15243A] shadow-sm">
            {page.company}
          </div>
        </div>
      </div>
      <div className="my-6 flex justify-center gap-2" aria-label={`Page ${index + 1} of ${pages.length}`}>
        {pages.map((item, pageIndex) => (
          <button
            key={item.title}
            type="button"
            aria-label={`Go to page ${pageIndex + 1}`}
            onClick={() => setIndex(pageIndex)}
            className={`h-2 rounded-full transition-all ${pageIndex === index ? "w-4 bg-[#0B923B]" : "w-2 bg-[#D1D5DB]"}`}
          />
        ))}
      </div>
      <Link
        href="/create-account"
        className="rounded-xl bg-[#0B4FA8] px-4 py-3 text-center font-semibold text-white"
      >
        Get Started →
      </Link>
      <button
        type="button"
        className="mt-3 rounded-xl border border-[#D5DCE7] px-4 py-3 font-semibold text-[#26364B]"
        onClick={() => setIndex((current) => (current + 1) % pages.length)}
      >
        Next
      </button>
    </section>
  );
}
