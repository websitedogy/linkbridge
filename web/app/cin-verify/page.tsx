import Link from "next/link";
import RegistrySubmissionForm from "./registry-submission-form";

export default function CinVerifyPage() {
  return (
    <div className="space-y-4">
      <RegistrySubmissionForm />
      <p className="text-center text-sm text-zinc-500">
        Need to decode a CIN? <Link href="/cin-lookup" className="underline">Open CIN Verify</Link>
      </p>
    </div>
  );
}
