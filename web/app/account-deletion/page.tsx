import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { legalPolicies } from "@/features/legal/policies";

export const metadata: Metadata = {
  title: "Account and Data Deletion | Linkbridge",
  description: legalPolicies.deletion.description,
};

export default function AccountDeletionPage() {
  return <LegalPage policy={legalPolicies.deletion} />;
}
