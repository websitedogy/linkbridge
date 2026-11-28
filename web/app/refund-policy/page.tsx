import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { legalPolicies } from "@/features/legal/policies";

export const metadata: Metadata = {
  title: "Refund and Cancellation Policy | Linkbridge",
  description: legalPolicies.refunds.description,
};

export default function RefundPolicyPage() {
  return <LegalPage policy={legalPolicies.refunds} />;
}
