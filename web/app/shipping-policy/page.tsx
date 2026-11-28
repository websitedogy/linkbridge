import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { legalPolicies } from "@/features/legal/policies";

export const metadata: Metadata = {
  title: "Shipping and Delivery Policy | Linkbridge",
  description: legalPolicies.shipping.description,
};

export default function ShippingPolicyPage() {
  return <LegalPage policy={legalPolicies.shipping} />;
}
