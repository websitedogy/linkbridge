"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/features/auth/use-session";

const items = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/sale", label: "Sell", icon: "sell" },
  { href: "/cin-verify", label: "Registry CIN", icon: "registry" },
  { href: "/buy", label: "Buy", icon: "buy" },
  { href: "/chats", label: "Chat", icon: "chat" },
] as const;

export function BottomNav({
  showOnDesktop = false,
}: {
  showOnDesktop?: boolean;
}) {
  const pathname = usePathname();
  const session = useSession();

  return (
    <nav
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-[#E5E7EB] bg-white ${showOnDesktop ? "md:inset-x-auto md:bottom-5 md:left-1/2 md:w-[min(620px,calc(100%-32px))] md:-translate-x-1/2 md:overflow-hidden md:rounded-2xl md:border md:shadow-[0_12px_36px_rgba(15,35,65,0.16)]" : "md:hidden"}`}
    >
      <ul className="mx-auto grid h-16 max-w-3xl grid-cols-5 px-1 pt-2 pb-[max(0.45rem,env(safe-area-inset-bottom))] text-center md:h-[72px]">
        {items.map((item) => {
          const href =
            item.href === "/" && session.data
              ? "/dashboard"
              : item.href;
          const active = isActive(pathname, href);
          return (
            <li key={item.href}>
              <Link
                href={href}
                className={`flex flex-col items-center gap-1 whitespace-nowrap pb-1 text-[11px] font-medium ${active ? "text-[#087F32]" : "text-[#6B7280]"}`}
              >
                <NavIcon name={item.icon} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/" || pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavIcon({ name }: { name: string }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    "aria-hidden": true as const,
  };

  if (name === "home") {
    return (
      <svg {...common}>
        <path d="m3.5 10 8.5-7 8.5 7v10a1 1 0 0 1-1 1H4.5a1 1 0 0 1-1-1z" />
        <path d="M9 21v-7h6v7" />
      </svg>
    );
  }
  if (name === "registry") {
    return (
      <svg {...common}>
        <path d="M6 3.5h8l4 4V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z" />
        <path d="M14 3.5v5h5M8 13h8M8 16h8" />
      </svg>
    );
  }
  if (name === "sell") {
    return (
      <svg {...common}>
        <path d="M4 8h16v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" />
        <path d="M8 8V6a4 4 0 0 1 8 0v2M12 12v4M10 14h4" />
      </svg>
    );
  }
  if (name === "search") {
    return (
      <svg {...common}>
        <circle cx="11" cy="11" r="6.5" />
        <path d="M16 16.5 20 20.5" />
      </svg>
    );
  }
  if (name === "buy") {
    return (
      <svg {...common}>
        <path d="M6 8h12l-1 12H7L6 8z" />
        <path d="M9 8V7a3 3 0 0 1 6 0v1" />
      </svg>
    );
  }
  if (name === "chat") {
    return (
      <svg {...common}>
        <path d="M6 17.5 3.5 20V6.5A2.5 2.5 0 0 1 6 4h12a2.5 2.5 0 0 1 2.5 2.5v8A3 3 0 0 1 17.5 17.5z" />
        <path d="M8 9h8M8 12.5h5" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="8" r="3" />
      <path d="M5.5 19a6.5 6.5 0 0 1 13 0" />
    </svg>
  );
}
