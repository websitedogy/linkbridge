"use client";

import Script from "next/script";
import Link from "next/link";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ErrorBanner } from "@/components/error-banner";
import { useSession } from "@/features/auth/use-session";
import { marketplace } from "@/features/marketplace/api";

type RazorpayPaymentResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill: {
    name: string;
    email: string;
  };
  handler: (response: RazorpayPaymentResponse) => void;
  modal: {
    ondismiss: () => void;
  };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
    };
  }
}

export function RazorpayCheckoutButton({
  slug,
  title,
}: {
  slug: string;
  title: string;
}) {
  const session = useSession();
  const queryClient = useQueryClient();
  const paymentSummary = useQuery({
    queryKey: ["payment-summary", slug],
    queryFn: ({ signal }) => marketplace.paymentSummary(slug, signal),
    enabled: Boolean(session.data),
    refetchInterval: session.data ? 30_000 : false,
    retry: false,
  });
  const [scriptReady, setScriptReady] = useState(false);
  const [scriptError, setScriptError] = useState<Error | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [notice, setNotice] = useState("");
  const [selectedPercentage, setSelectedPercentage] = useState("10");
  const summary = paymentSummary.data;
  const percentageOptions = summary
    ? [10, 25, 50, 75, 100]
        .map((percentage) => ({
          value: String(percentage),
          label: `${percentage}%`,
          amount: Math.round(
            (summary.total_amount_minor * percentage) / 100,
          ),
        }))
        .filter(
          (option) =>
            option.amount > 0 &&
            option.amount <= summary.remaining_amount_minor,
        )
    : [];
  const hasRemainingOption =
    summary !== undefined &&
    summary.remaining_amount_minor > 0 &&
    !percentageOptions.some(
      (option) => option.amount === summary.remaining_amount_minor,
    );
  const options = hasRemainingOption
    ? [
        ...percentageOptions,
        {
          value: "remaining",
          label: `Pay remaining balance (${Math.round(
            (summary.remaining_amount_minor * 100) /
              summary.total_amount_minor,
          )}%)`,
          amount: summary.remaining_amount_minor,
        },
      ]
    : percentageOptions;
  const pendingOption = summary?.pending_payment
    ? options.find(
        (option) =>
          option.amount === summary.pending_payment?.amount_minor,
      )
    : undefined;
  const activeOption =
    pendingOption ??
    options.find((option) => option.value === selectedPercentage) ??
    options[0];
  const selectedAmount = activeOption?.amount ?? 0;
  const remainingAfterPayment = Math.max(
    0,
    (summary?.remaining_amount_minor ?? 0) - selectedAmount,
  );

  async function startPayment() {
    if (!window.Razorpay) {
      setError(new Error("Razorpay Checkout is not ready. Please try again."));
      return;
    }

    setError(null);
    setNotice("");
    setIsStarting(true);

    try {
      const order = await marketplace.createPaymentOrder(
        slug,
        activeOption?.value ?? selectedPercentage,
      );
      if (order.amount !== selectedAmount) {
        await queryClient.invalidateQueries({
          queryKey: ["payment-summary", slug],
        });
        setError(
          new Error("The balance changed. Review the updated amount before paying."),
        );
        return;
      }

      const checkout = new window.Razorpay({
        key: order.key_id,
        order_id: order.order_id,
        amount: order.amount,
        currency: order.currency,
        name: "LinksBridge",
        description: title,
        prefill: {
          name: session.data?.name ?? "",
          email: session.data?.email ?? "",
        },
        handler: async (payment) => {
          setIsVerifying(true);
          setError(null);

          try {
            const result = await marketplace.verifyPayment(payment);
            await queryClient.invalidateQueries({
              queryKey: ["payment-summary", slug],
            });
            setNotice(
              result.purchase_status === "paid"
                ? "Full payment verified. The admin has the payment details and will contact you about next steps."
                : `Installment received. Remaining balance: ${formatPaymentMoney(result.remaining_amount_minor)}.`,
            );
          } catch (verificationError) {
            setError(
              verificationError instanceof Error
                ? verificationError
                : new Error("Could not verify the payment."),
            );
          } finally {
            setIsVerifying(false);
          }
        },
        modal: {
          ondismiss: () => {
            setNotice(
              "Checkout was closed before payment verification. If you see a debit, contact support.",
            );
          },
        },
      });

      checkout.open();
    } catch (paymentError) {
      setError(
        paymentError instanceof Error
          ? paymentError
          : new Error("Could not start the payment."),
      );
    } finally {
      setIsStarting(false);
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-zinc-500">
        Payment goes to the LinksBridge Razorpay account configured by the
        administrator. Business ownership transfer is handled separately.
      </p>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
        onError={() => {
          setScriptError(new Error("Could not load Razorpay Checkout."));
          setScriptReady(false);
        }}
      />
      {session.data ? paymentSummary.isLoading ? (
        <p className="text-sm text-zinc-600">Loading your payment balance…</p>
      ) : paymentSummary.error ? (
        <ErrorBanner error={paymentSummary.error} />
      ) : summary ? (
        <div className="space-y-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-zinc-800">
              Choose how much to pay now
            </span>
            <select
              value={activeOption?.value ?? ""}
              onChange={(event) => setSelectedPercentage(event.target.value)}
              disabled={
                Boolean(summary.pending_payment) ||
                summary.status === "paid" ||
                summary.status === "unavailable" ||
                summary.checkout_busy ||
                options.length === 0
              }
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm disabled:bg-zinc-100"
            >
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div className="flex justify-between gap-3">
              <dt className="text-zinc-600">Business price</dt>
              <dd className="font-medium">
                {formatPaymentMoney(summary.total_amount_minor, summary.currency)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-zinc-600">Paid so far</dt>
              <dd className="font-medium">
                {formatPaymentMoney(summary.paid_amount_minor, summary.currency)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="font-semibold text-zinc-900">Paying now</dt>
              <dd className="font-semibold text-zinc-900">
                {formatPaymentMoney(selectedAmount, summary.currency)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-zinc-600">Balance after this payment</dt>
              <dd className="font-medium">
                {formatPaymentMoney(remainingAfterPayment, summary.currency)}
              </dd>
            </div>
          </dl>

          {summary.status === "unavailable" ? (
            <p role="status" className="text-sm text-amber-800">
              Online payment is not available for this business. Please contact
              support.
            </p>
          ) : summary.status === "paid" ? (
            <p role="status" className="text-sm font-medium text-green-800">
              This business has been fully paid for.
            </p>
          ) : summary.checkout_busy ? (
            <p role="status" className="text-sm text-amber-800">
              Another buyer is checking out. Please try again shortly.
            </p>
          ) : (
            <>
              {summary.pending_payment ? (
                <p className="text-xs text-amber-800">
                  A payment attempt is still open. Retry the same installment
                  before choosing a different amount.
                </p>
              ) : null}
              <button
                type="button"
                onClick={startPayment}
                disabled={
                  !scriptReady ||
                  isStarting ||
                  isVerifying ||
                  selectedAmount < 1 ||
                  !activeOption
                }
                className="inline-flex rounded-lg bg-[#0B4FA8] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isStarting
                  ? "Preparing payment…"
                  : isVerifying
                    ? "Verifying payment…"
                    : scriptReady
                      ? `Pay ${formatPaymentMoney(selectedAmount, summary.currency)} with Razorpay`
                      : "Loading secure checkout…"}
              </button>
            </>
          )}
        </div>
      ) : (
        <p className="text-sm text-zinc-600">Could not load payment details.</p>
      ) : (
        <div>
          <p className="text-sm text-zinc-600">
            <Link
              className="font-medium text-[#0B4FA8] underline"
              href={`/login?redirect=${encodeURIComponent(`/buy/checkout/${slug}`)}`}
            >
              Sign in
            </Link>{" "}
            to buy this business.
          </p>
          <ErrorBanner error={session.error} />
        </div>
      )}
      {scriptError ? <ErrorBanner error={scriptError} /> : null}
      <ErrorBanner error={error} />
      {notice ? (
        <p role="status" className="text-sm text-blue-800">
          {notice}
        </p>
      ) : null}
    </div>
  );
}

function formatPaymentMoney(amountMinor: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountMinor / 100);
}
