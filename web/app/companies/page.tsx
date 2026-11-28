import { redirect } from "next/navigation";

export default async function CompaniesByTypePage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const query = new URLSearchParams();
  if (type) query.set("business_type", type);
  redirect(query.size ? `/buy?${query.toString()}` : "/buy");
}
