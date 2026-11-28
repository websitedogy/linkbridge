import Logo from "./Logo";
import { footerLinks } from "../data";
import Link from "next/link";

const policyLinks = [
  { label: "Privacy", href: "/privacy-policy" },
  { label: "Terms", href: "/terms-of-service" },
  { label: "Cookies", href: "/cookie-policy" },
  { label: "Refunds", href: "/refund-policy" },
  { label: "Shipping", href: "/shipping-policy" },
  { label: "Account deletion", href: "/account-deletion" },
] as const;

export default function Footer() {
  return (
    <footer className="bg-harbor-950 text-white">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-xs text-white/65">
              A marketplace where buyers and sellers meet in the middle, and
              payment is held until delivery.
            </p>
          </div>
          {Object.entries(footerLinks).map(([group, items]) => (
            <nav key={group} aria-label={group}>
              <h3 className="font-display text-lg font-semibold tracking-normal">
                {group}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {items.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="text-white/65 transition-colors hover:text-white"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-white/55 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} LinkBridge. All rights reserved.</p>
          <nav
            aria-label="Legal and policy links"
            className="flex flex-wrap gap-x-5 gap-y-2"
          >
            {policyLinks.map((policy) => (
              <Link
                key={policy.href}
                href={policy.href}
                className="underline-offset-4 hover:text-white hover:underline"
              >
                {policy.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
