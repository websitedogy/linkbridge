"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { ErrorBanner } from "@/components/error-banner";
import { marketplace } from "@/features/marketplace/api";
import { getSafeReturnPath } from "@/lib/navigation";

export default function VerifyOtpForm() {
  const params = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const email = params.get("email") ?? "";
  const returnPath = getSafeReturnPath(params.get("redirect"));
  const [otp, setOtp] = useState("");
  const [notice, setNotice] = useState("");
  const verify = useMutation({
    mutationFn: () => marketplace.verifyOtp({ email, otp: otp.trim() }),
    onSuccess: (user) => {
      queryClient.setQueryData(["me"], user);
      router.push(returnPath ?? "/dashboard");
    },
  });
  const resend = useMutation({
    mutationFn: () => marketplace.resendOtp(email),
    onSuccess: () => setNotice("OTP sent to your email."),
  });

  return (
    <section className="mx-auto max-w-md space-y-4 rounded-lg border border-zinc-200 bg-white p-6">
      <h1 className="text-2xl font-semibold">Verify your email</h1>
      <p className="text-sm text-zinc-600">
        Enter the 6-digit code we sent to {email || "your email"}.
      </p>
      <form
        className="space-y-4"
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          verify.mutate();
        }}
      >
        <label className="block text-sm">
          6-digit OTP
          <input
            className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            value={otp}
            onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
            required
          />
        </label>
        <ErrorBanner error={verify.error ?? resend.error} />
        {notice ? <p className="text-sm text-green-700">{notice}</p> : null}
        <button
          className="w-full rounded-md bg-zinc-900 px-4 py-2 text-white disabled:opacity-60"
          type="submit"
          disabled={verify.isPending || email.length === 0}
        >
          {verify.isPending ? "Verifying…" : "Verify OTP"}
        </button>
      </form>
      <button
        type="button"
        className="w-full text-sm font-medium text-[#0B4FA8] disabled:opacity-60"
        onClick={() => resend.mutate()}
        disabled={resend.isPending || email.length === 0}
      >
        {resend.isPending ? "Sending…" : "Resend OTP"}
      </button>
      <p className="text-center text-sm">
        Wrong email? <Link href="/login">Go back</Link>
      </p>
    </section>
  );
}
