import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { legalPolicies } from "@/features/legal/policies";

export const metadata: Metadata = {
  title: "Privacy Policy | Linkbridge",
  description: legalPolicies.privacy.description,
};

export default function PrivacyPolicyPage() {
  return <LegalPage policy={legalPolicies.privacy} />;
}
