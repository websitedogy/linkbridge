import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { legalPolicies } from "@/features/legal/policies";

export const metadata: Metadata = {
  title: "Terms of Service | Linkbridge",
  description: legalPolicies.terms.description,
};

export default function TermsOfServicePage() {
  return <LegalPage policy={legalPolicies.terms} />;
}
