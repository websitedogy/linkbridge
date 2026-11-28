import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { legalPolicies } from "@/features/legal/policies";

export const metadata: Metadata = {
  title: "Cookie Policy | Linkbridge",
  description: legalPolicies.cookies.description,
};

export default function CookiePolicyPage() {
  return <LegalPage policy={legalPolicies.cookies} />;
}
