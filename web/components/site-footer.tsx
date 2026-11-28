import Link from "next/link";
import Image from "next/image";

const footerLinks = [
  {
    title: "Marketplace",
    links: [
      { label: "Browse businesses", href: "/buy" },
      { label: "Sell a business", href: "/sale" },
      { label: "Company search", href: "/cin-verify" },
    ],
  },
  {
    title: "Get started",
    links: [
      { label: "Create an account", href: "/register" },
      { label: "Log in", href: "/login" },
      { label: "Licences", href: "/licences" },
    ],
  },
  {
    title: "Policies",
    links: [
      { label: "Privacy policy", href: "/privacy-policy" },
      { label: "Terms of service", href: "/terms-of-service" },
      { label: "Cookie policy", href: "/cookie-policy" },
      { label: "Refunds & cancellations", href: "/refund-policy" },
      { label: "Shipping & delivery", href: "/shipping-policy" },
      { label: "Account deletion", href: "/account-deletion" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-[#14243A] text-white">
      <div className="mx-auto grid max-w-6xl gap-9 px-4 py-10 sm:grid-cols-2 sm:gap-10 sm:px-6 sm:py-12 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-sm">
          <Link href="/" aria-label="LinkBridge home" className="inline-flex">
            <Image
              src="/linkbridge-brand.png"
              alt="LinkBridge"
              width={680}
              height={397}
              className="h-14 w-auto rounded-md bg-white p-1"
            />
          </Link>
          <p className="mt-3 text-sm leading-6 text-white/70">
            A simpler way to discover business opportunities and make your next move.
          </p>
          <a
            href="mailto:taxlinkbridge@gmail.com"
            className="mt-3 inline-block text-sm text-white/80 underline-offset-4 hover:text-white hover:underline"
          >
            taxlinkbridge@gmail.com
          </a>
          <p className="mt-2 text-xs text-white/50">
            Serving users across India
          </p>
        </div>

        {footerLinks.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="text-sm font-semibold">{group.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm leading-5 text-white/70 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} LinksBridge. All rights reserved.</p>
          <p>Privacy questions? Contact taxlinkbridge@gmail.com.</p>
        </div>
      </div>
    </footer>
  );
}
