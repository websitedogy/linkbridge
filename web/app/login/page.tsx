"use client";

import { ArrowRight, Check, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import type { FormEvent } from "react";
import { ErrorBanner } from "@/components/error-banner";
import { marketplace } from "@/features/marketplace/api";
import { getSafeReturnPath } from "@/lib/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const login = useMutation({
    mutationFn: () => marketplace.requestOtp(email.trim()),
    onSuccess: () => {
      const params = new URLSearchParams({ email: email.trim() });
      const returnPath = getSafeReturnPath(
        new URLSearchParams(window.location.search).get("redirect"),
      );
      if (returnPath) params.set("redirect", returnPath);
      router.push(`/verify-otp?${params.toString()}`);
    },
  });

  return (
    <div className="mx-auto w-full max-w-5xl py-3 sm:py-6">
      <div className="grid overflow-hidden rounded-[1.5rem] border border-[#E3E9ED] bg-white shadow-[0_24px_70px_rgba(13,34,54,0.12)] sm:rounded-[1.75rem] md:min-h-[34rem] md:grid-cols-[0.92fr_1.08fr]">
        <section className="relative isolate hidden overflow-hidden bg-[radial-gradient(circle_at_top_right,rgba(11,146,59,0.18),transparent_35%),linear-gradient(145deg,#12395f,#0D2236_60%,#0A1928)] px-6 py-7 text-white sm:px-10 sm:py-9 md:flex md:flex-col md:justify-between md:px-8 md:py-9 lg:px-12 lg:py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -right-36 -z-10 size-[24rem] rounded-full border border-white/10"
          >
            <div className="absolute inset-8 rounded-full border border-white/10" />
            <div className="absolute inset-16 rounded-full border border-white/10" />
            <div className="absolute top-1/2 left-0 h-px w-full bg-white/10" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-8 bottom-12 -z-10 size-2 rounded-full bg-[#0B923B] shadow-[0_0_28px_10px_rgba(8,127,50,0.18)]"
          />

          <div className="relative">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#0B4FA8] text-xl font-extrabold text-white shadow-lg shadow-black/15">
                B
              </span>
              <div>
                <p className="text-sm font-bold tracking-tight">LinksBridge</p>
                <p className="mt-0.5 text-[10px] font-semibold tracking-[0.2em] text-white/55 uppercase">
                  Business marketplace
                </p>
              </div>
            </div>

            <div className="mt-8 max-w-lg sm:mt-10 md:mt-8 lg:mt-20">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#EAF6EC] uppercase">
                Your next move starts here
              </p>
              <h2 className="mt-3 font-display text-3xl leading-[1.08] font-semibold tracking-tight text-white sm:mt-4 sm:text-4xl lg:text-5xl">
                Find the right opportunity. Make it yours.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-6 text-white/70 sm:mt-5 sm:text-base">
                Explore businesses, manage your listings, and take your next
                step with LinksBridge.
              </p>
            </div>
          </div>

          <div className="relative mt-8 hidden grid-cols-2 gap-3 lg:grid">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
              <span className="flex size-8 items-center justify-center rounded-full bg-[#087F32] text-white">
                <Check size={16} aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold">Discover</p>
              <p className="mt-1 text-xs leading-5 text-white/60">
                Explore business opportunities in one place.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
              <span className="flex size-8 items-center justify-center rounded-full bg-[#087F32] text-white">
                <ArrowRight size={16} aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold">Get started</p>
              <p className="mt-1 text-xs leading-5 text-white/60">
                Sign in securely with a one-time email code.
              </p>
            </div>
          </div>
        </section>

        <section className="flex items-center px-6 py-8 sm:px-10 sm:py-12 md:px-8 lg:px-14">
          <div className="mx-auto w-full max-w-sm">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D9EBDD] bg-[#F1F8F2] px-3 py-1.5 text-xs font-semibold text-[#076B2C]">
              <ShieldCheck size={15} aria-hidden="true" />
              Secure sign-in
            </div>
            <p className="mt-5 text-xs font-semibold tracking-[0.18em] text-[#087F32] uppercase">
              Welcome back
            </p>
            <h1 className="mt-2 font-display text-3xl leading-tight font-semibold tracking-tight text-[#0D2236] sm:text-4xl">
              Log in to your account
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#53627A]">
              Enter your email and we’ll send you a one-time sign-in code.
            </p>

            <form
              className="mt-8 space-y-5"
              onSubmit={(event: FormEvent) => {
                event.preventDefault();
                login.mutate();
              }}
            >
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold text-[#21364A]"
              >
                Email address
                <span className="relative mt-2 block">
                  <Mail
                    size={18}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#8AA0B2]"
                  />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="you@example.com"
                    aria-describedby="login-email-help"
                    className="h-13 w-full rounded-xl border border-[#D0D9E0] bg-white pr-4 pl-11 text-base text-[#0D2236] outline-none transition placeholder:text-[#9AA8B5] hover:border-[#8AA0B2] focus:border-[#087F32] focus:ring-4 focus:ring-[#087F32]/10"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </span>
              </label>
              <p id="login-email-help" className="-mt-3 text-xs text-[#718096]">
                Make sure you can access this inbox to receive your code.
              </p>

              <ErrorBanner error={login.error} />

              <button
                className="group flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#0B2E71] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(13,34,54,0.18)] transition hover:bg-[#103A7A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B923B] disabled:cursor-not-allowed disabled:opacity-65"
                type="submit"
                disabled={login.isPending}
              >
                <span aria-live="polite">
                  {login.isPending ? "Sending your code…" : "Send sign-in code"}
                </span>
                {!login.isPending ? (
                  <ArrowRight
                    size={17}
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                ) : null}
              </button>
            </form>

            <p className="mt-7 border-t border-[#E3E9ED] pt-6 text-sm text-[#53627A]">
              New to LinksBridge?{" "}
              <Link
                href="/register"
                className="font-semibold text-[#087F32] underline-offset-4 hover:text-[#087F32] hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B923B]"
              >
                Create an account
              </Link>
            </p>

            <div className="mt-6 flex items-start gap-2 border-t border-[#E3E9ED] pt-5 text-xs leading-5 text-[#718096] sm:mt-7">
              <ShieldCheck
                size={17}
                aria-hidden="true"
                className="shrink-0 text-[#087F32]"
              />
              <span>
                No password needed. Your one-time sign-in code is sent securely
                to your email.
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
