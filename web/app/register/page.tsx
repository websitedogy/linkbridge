"use client";

import { ArrowLeft, LoaderCircle, Mail, Phone, UserRound } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { ErrorBanner } from "@/components/error-banner";
import { marketplace } from "@/features/marketplace/api";

const inputClassName =
  "h-12 w-full rounded-xl border border-[#E5E7EB] bg-white pr-4 pl-12 text-sm text-[#1A1F1C] outline-none transition placeholder:text-[#6B7280] hover:border-[#C8D0D7] focus:border-[#087F32] focus:ring-4 focus:ring-[#087F32]/10";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const register = useMutation({
    mutationFn: () =>
      marketplace.register({
        name: name.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
      }),
    onSuccess: () => {
      router.push(`/verify-otp?email=${encodeURIComponent(email.trim())}`);
    },
  });

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-6xl flex-1 items-start justify-center py-3 sm:items-center sm:py-10">
      <section className="w-full max-w-md rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-[0_12px_36px_rgba(26,31,28,0.07)] sm:p-8">
        <Link
          href="/onboarding"
          aria-label="Back to onboarding"
          className="inline-flex size-11 items-center justify-center rounded-full border border-[#E5E7EB] text-[#1A1F1C] transition hover:bg-[#F6F7F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F32]"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>

        <div className="mt-5">
          <h1 className="text-[22px] leading-[1.25] font-bold text-[#1A1F1C]">
            Create Account
          </h1>
          <p className="mt-2 text-sm leading-5 text-[#6B7280]">
            Enter your details to get started
          </p>
        </div>

        <form
          className="mt-6 space-y-3"
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            register.mutate();
          }}
        >
          <div className="relative">
            <label htmlFor="register-name" className="sr-only">
              Full name
            </label>
            <UserRound
              size={20}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#6B7280]"
            />
            <input
              id="register-name"
              name="name"
              className={inputClassName}
              autoComplete="name"
              autoCapitalize="words"
              placeholder="Full Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="relative">
            <label htmlFor="register-mobile" className="sr-only">
              Mobile number
            </label>
            <Phone
              size={20}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#6B7280]"
            />
            <input
              id="register-mobile"
              name="mobile"
              className={inputClassName}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="Mobile Number"
              value={mobile}
              onChange={(event) => setMobile(event.target.value)}
              required
            />
          </div>

          <div className="relative">
            <label htmlFor="register-email" className="sr-only">
              Email
            </label>
            <Mail
              size={20}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#6B7280]"
            />
            <input
              id="register-email"
              name="email"
              className={inputClassName}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <ErrorBanner error={register.error} />

          <button
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#087F32] px-4 text-[15px] font-semibold text-white transition hover:bg-[#087F32] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F32] disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
            disabled={register.isPending}
          >
            {register.isPending ? (
              <>
                <LoaderCircle
                  size={20}
                  aria-hidden="true"
                  className="animate-spin"
                />
                <span aria-live="polite">Sending OTP…</span>
              </>
            ) : (
              "Send OTP"
            )}
          </button>
        </form>

        <p className="mt-3 flex flex-wrap items-center justify-center text-[13px] leading-5 text-[#6B7280]">
          <span>Already have an account?</span>
          <Link
            href="/login"
            className="ml-1 rounded-sm font-semibold text-[#087F32] underline-offset-4 hover:text-[#076B2C] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F32]"
          >
            Login
          </Link>
        </p>
      </section>
    </div>
  );
}
