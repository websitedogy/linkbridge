import { redirect } from "next/navigation";

export default function SellPage() {
  redirect("/seller/companies/create?next=listing");
}
