"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { testimonials } from "../data";

export default function Testimonials() {
  const [activeIndex, setActiveIndex] = useState(0);
  const testimonial = testimonials[activeIndex];

  function showPrevious() {
    setActiveIndex((current) =>
      (current - 1 + testimonials.length) % testimonials.length,
    );
  }

  function showNext() {
    setActiveIndex((current) => (current + 1) % testimonials.length);
  }

  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-28">
        <div className="max-w-md">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#087F32]">
            Customer stories
          </p>
          <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-[#0B2E71] sm:text-4xl">
            That’s what our customers say
          </h2>
          <p className="mt-5 text-base leading-7 text-[#53647A] sm:text-lg">
            Buyers and sellers share their experiences trading through
            LinkBridge.
          </p>
        </div>

        <div>
          <figure
            className="relative min-h-[300px] rounded-2xl border border-[#DDE5EF] bg-white p-6 shadow-[0_12px_36px_rgba(11,46,113,0.08)] sm:p-8 lg:min-h-[320px]"
            aria-roledescription="testimonial"
          >
            <Quote
              size={42}
              strokeWidth={1.4}
              aria-hidden="true"
              className="absolute top-6 right-6 rotate-180 text-[#13A4D5] sm:top-8 sm:right-8"
            />

            <figcaption className="flex items-center gap-4 pr-12">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#E8EEF9] text-lg font-semibold text-[#0B2E71]">
                {getInitials(testimonial.name)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-lg font-semibold text-[#0B2E71] sm:text-xl">
                  {testimonial.name}
                </span>
                <span className="mt-1 block text-sm leading-5 text-[#64748B]">
                  {testimonial.role}
                </span>
              </span>
            </figcaption>

            <blockquote
              key={testimonial.name}
              aria-live="polite"
              className="mt-7 max-w-2xl text-base leading-7 text-[#27364B] sm:text-lg sm:leading-8"
            >
              {testimonial.quote}
            </blockquote>
          </figure>

          <div className="mt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={showPrevious}
              aria-label="Previous testimonial"
              className="grid h-11 w-11 place-items-center rounded-full border border-[#C9D4E1] text-[#0B2E71] transition-colors hover:border-[#0B2E71] hover:bg-[#F2F6FB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4FA8]"
            >
              <ArrowLeft size={19} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Next testimonial"
              className="grid h-11 w-11 place-items-center rounded-full border border-[#C9D4E1] text-[#0B2E71] transition-colors hover:border-[#0B2E71] hover:bg-[#F2F6FB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4FA8]"
            >
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}
