export type CategoryId =
  | "equipment"
  | "vehicles"
  | "electronics"
  | "property"
  | "materials"
  | "services";

export const categories: {
  id: CategoryId;
  name: string;
  blurb: string;
  count: string;
}[] = [
  {
    id: "equipment",
    name: "Machinery and equipment",
    blurb: "Lathes, presses, generators, packaging lines. New and refurbished.",
    count: "12,480 listings",
  },
  {
    id: "vehicles",
    name: "Vehicles",
    blurb: "Cars, trucks, tractors and two-wheelers with checked papers.",
    count: "8,915 listings",
  },
  {
    id: "electronics",
    name: "Electronics",
    blurb: "Phones, laptops, servers and components.",
    count: "15,302 listings",
  },
  {
    id: "property",
    name: "Property",
    blurb: "Shops, warehouses and plots.",
    count: "3,240 listings",
  },
  {
    id: "materials",
    name: "Raw materials",
    blurb: "Steel, textiles, grain and packaging by the lot.",
    count: "6,770 listings",
  },
  {
    id: "services",
    name: "Services",
    blurb: "Transport, repair, installation and inspection.",
    count: "4,118 listings",
  },
];

export const stats = [
  { value: "5,000+", label: "Registered Buyers" },
  { value: "3,200+", label: "Companies Listed" },
  { value: "1,200+", label: "Successful Deals" },
  { value: "40+", label: "Industries" },
  { value: "25+", label: "Countries" },
];

export const buySteps = [
  {
    title: "Search or post a request",
    body: "Browse listings, or describe what you need and let sellers come to you.",
  },
  {
    title: "Compare verified sellers",
    body: "Every seller shows ID checks, deal history and response time before you message.",
  },
  {
    title: "Pay into escrow",
    body: "Your money is held by LinkBridge, not sent to the seller.",
  },
  {
    title: "Confirm delivery",
    body: "Inspect the goods. Approve the deal and payment is released.",
  },
];

export const sellSteps = [
  {
    title: "Create a listing",
    body: "Add photos, price and location. Most listings take under five minutes.",
  },
  {
    title: "Get matched with buyers",
    body: "Buyers searching or requesting your item are shown your listing first.",
  },
  {
    title: "Agree on price in chat",
    body: "Negotiate on LinkBridge. Offers and counter-offers stay on record.",
  },
  {
    title: "Ship and get paid",
    body: "Once the buyer confirms, funds reach your bank account within 72 hours.",
  },
];

export const testimonials = [
  {
    quote:
      "We sold a retired packaging line to a buyer in another state. We never met him, and the money was in our account the day he signed off the delivery.",
    name: "Ramesh Naidu",
    role: "Owner, Naidu Packaging, Guntur",
  },
  {
    quote:
      "Escrow is the reason I buy second-hand machines here. If the lathe is not as described, my money is still mine.",
    name: "Priya Menon",
    role: "Workshop manager, Coimbatore",
  },
  {
    quote:
      "I post one request and get four quotes by evening. It replaced a week of phone calls.",
    name: "Imran Sheikh",
    role: "Procurement lead, Hyderabad",
  },
];

export const footerLinks = {
  Buy: [
    { label: "Browse listings", href: "/buy" },
    { label: "Post a request", href: "/buy" },
    { label: "Buyer protection", href: "#escrow" },
    { label: "Inspection partners", href: "/buy" },
  ],
  Sell: [
    { label: "Create a listing", href: "/sale" },
    { label: "Seller verification", href: "/sale" },
    { label: "Fees and payouts", href: "/sale" },
    { label: "Shipping partners", href: "/sale" },
  ],
  Company: [
    { label: "Licences", href: "/licences" },
    { label: "Contact support", href: "mailto:taxlinkbridge@gmail.com" },
  ],
};
