"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const ChatWidget = dynamic(
  () =>
    import("@/features/assistant/chat-widget").then(
      (module) => module.ChatWidget,
    ),
  { ssr: false },
);

const dashboardRoutePrefixes = [
  "/dashboard",
  "/buyer",
  "/seller",
  "/profile",
  "/edit-profile",
  "/my-ads",
  "/saved",
  "/interests",
  "/search",
  "/sell-tab",
  "/sell",
  "/sale",
  "/cin-verify",
  "/cin-lookup",
  "/buy",
  "/companies",
  "/listing",
  "/chats",
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<>{children}</>}>
      <PathnameAwareAppShell>{children}</PathnameAwareAppShell>
    </Suspense>
  );
}

function PathnameAwareAppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboard = pathname === "/dashboard";
  const isChatPage = pathname === "/chats";
  const isDashboardPage = dashboardRoutePrefixes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  if (pathname === "/") {
    return (
      <div className="min-h-full flex-1 bg-[#F7F8F6] pb-24 text-[#1A1F1C] md:pb-0">
        <SiteHeader />
        {children}
        {isChatPage ? null : <ChatWidget />}
        <BottomNav />
      </div>
    );
  }

  return (
    <>
      <SiteHeader />
      <main
        className={
          isDashboard
            ? "w-full flex-1 pb-28 md:pb-32"
            : "mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-28 md:pb-16"
        }
      >
        {children}
      </main>
      {isDashboardPage ? null : <SiteFooter />}
      {isChatPage ? null : <ChatWidget />}
      <BottomNav showOnDesktop={isDashboard || isChatPage} />
    </>
  );
}
