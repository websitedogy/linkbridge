"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { ErrorBanner } from "@/components/error-banner";
import { useSession } from "@/features/auth/use-session";
import { marketplace } from "@/features/marketplace/api";

const companyTypes = [
  ["llp", "LLP"],
  ["pvt-ltd", "Pvt Ltd"],
  ["opc", "OPC"],
  ["section-8", "Section 8 Company"],
  ["nidhi", "Nidhi Company"],
  ["producer", "Producer Company"],
] as const;

const cinPattern = /^[A-Z][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/;
const mobilePattern = /^[6-9][0-9]{9}$/;

export default function RegistrySubmissionForm() {
  const session = useSession();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [companyType, setCompanyType] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [cin, setCin] = useState("");
  const [directorContact, setDirectorContact] = useState("");
  const [directorEmail, setDirectorEmail] = useState("");
  const [location, setLocation] = useState("");
  const [coordinates, setCoordinates] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [locationError, setLocationError] = useState("");
  const [locating, setLocating] = useState(true);
  const manualLocation = useRef(false);

  const requestLocation = useCallback(() => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const latitude = coords.latitude;
        const longitude = coords.longitude;
        if (!manualLocation.current) {
          setCoordinates({ latitude, longitude });
          setLocation(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        }
        setLocating(false);
      },
      (error) => {
        if (!manualLocation.current) {
          setCoordinates(null);
          setLocationError(
            error.code === 1
              ? "Location permission is needed to detect your current location. You can enter it manually."
              : "Could not detect your current location. Try again or enter it manually.",
          );
        }
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 12000 },
    );
  }, []);

  const detectLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError(
        "Location is not supported by this browser. Enter your location manually.",
      );
      return;
    }

    setLocating(true);
    setLocationError("");
    manualLocation.current = false;
    requestLocation();
  }, [requestLocation]);

  useEffect(() => {
    if (navigator.geolocation) requestLocation();
    else {
      const timeout = window.setTimeout(() => {
        setLocationError(
          "Location is not supported by this browser. You can enter it manually.",
        );
        setLocating(false);
      }, 0);
      return () => window.clearTimeout(timeout);
    }
  }, [requestLocation]);

  const submit = useMutation({
    mutationFn: () =>
      marketplace.createRegistrySubmission({
        company_type: companyType,
        company_name: companyName.trim(),
        cin: cin.trim() ? cin.trim().toUpperCase() : null,
        director_contact: directorContact.replace(/\D/g, ""),
        director_email: directorEmail.trim(),
        location: location.trim(),
        latitude: coordinates?.latitude ?? null,
        longitude: coordinates?.longitude ?? null,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["registry-submissions"],
      });
      router.push("/sale");
    },
  });

  if (session.isLoading) return <p>Loading your account…</p>;
  if (!session.data) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-[#E7EBF1] bg-white p-6 text-center">
        <h1 className="text-2xl font-semibold">Registry CIN</h1>
        <p className="mt-2 text-sm text-[#536174]">
          Sign in to submit company details.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex rounded-lg bg-[#0B4FA8] px-4 py-2 text-sm font-semibold text-white"
        >
          Sign in
        </Link>
      </section>
    );
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit.mutate();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-[#E7EBF1] bg-white p-5 sm:p-7"
    >
      <div>
        <h1 className="text-2xl font-semibold">Registry CIN</h1>
        <p className="mt-2 text-sm text-[#536174]">
          Enter company details. After submission, the company appears on Sell
          as Unverified.
        </p>
      </div>
      <label className="block text-sm">
        Company type
        <select
          className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2"
          value={companyType}
          onChange={(event) => setCompanyType(event.target.value)}
          required
        >
          <option value="">Select a company type</option>
          {companyTypes.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        Company name
        <input
          className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2"
          value={companyName}
          onChange={(event) => setCompanyName(event.target.value)}
          required
        />
      </label>
      <label className="block text-sm">
        CIN number (optional)
        <input
          className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 uppercase"
          value={cin}
          onChange={(event) =>
            setCin(
              event.target.value
                .replace(/[^a-z0-9]/gi, "")
                .slice(0, 21)
                .toUpperCase(),
            )
          }
          pattern="[A-Z][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}"
          title="Enter a valid 21-character CIN, or leave this blank."
          maxLength={21}
        />
      </label>
      <label className="block text-sm">
        Director contact number
        <input
          className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2"
          type="tel"
          inputMode="numeric"
          value={directorContact}
          onChange={(event) =>
            setDirectorContact(
              event.target.value.replace(/\D/g, "").slice(0, 10),
            )
          }
          pattern="[6-9][0-9]{9}"
          title="Enter a valid 10-digit mobile number."
          required
        />
      </label>
      <label className="block text-sm">
        Director email
        <input
          className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2"
          type="email"
          value={directorEmail}
          onChange={(event) => setDirectorEmail(event.target.value)}
          required
        />
      </label>
      <div className="space-y-2 rounded-lg border border-zinc-200 bg-[#F7F8F6] p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold">Current location</h2>
          <button
            type="button"
            aria-label="Detect current location"
            className="text-sm font-medium text-[#0B4FA8] disabled:opacity-60"
            onClick={detectLocation}
            disabled={locating}
          >
            {locating ? "Detecting…" : "Detect"}
          </button>
        </div>
        <p className="text-xs text-[#64748B]">
          We’ll try to detect it automatically. You can also enter a city, area,
          or address below.
        </p>
        {locationError ? (
          <p className="text-sm text-amber-800">{locationError}</p>
        ) : null}
        <input
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2"
          aria-label="Current location"
          placeholder={
            locating ? "Detecting your location…" : "City, area or address"
          }
          value={location}
          onChange={(event) => {
            manualLocation.current = true;
            setLocation(event.target.value);
            setCoordinates(null);
            setLocationError("");
          }}
          required
        />
      </div>
      <ErrorBanner error={submit.error ?? session.error} />
      <button
        className="w-full rounded-md bg-[#0B4FA8] px-4 py-3 font-semibold text-white disabled:opacity-60"
        type="submit"
        disabled={
          submit.isPending ||
          !cinIsValid(cin) ||
          !mobilePattern.test(directorContact)
        }
      >
        {submit.isPending ? "Submitting…" : "Submit"}
      </button>
      {!cinIsValid(cin) && cin.trim() ? (
        <p className="text-sm text-red-700">
          Enter a valid 21-character CIN, or leave it blank.
        </p>
      ) : null}
      {!mobilePattern.test(directorContact) && directorContact.length > 0 ? (
        <p className="text-sm text-red-700">
          Enter a valid 10-digit mobile number.
        </p>
      ) : null}
    </form>
  );
}

function cinIsValid(cin: string) {
  return !cin.trim() || cinPattern.test(cin.trim().toUpperCase());
}
