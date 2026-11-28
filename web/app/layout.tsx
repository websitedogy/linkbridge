import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "@fontsource-variable/bricolage-grotesque/opsz.css";
import "@fontsource-variable/instrument-sans/index.css";
import { AppShell } from "@/components/app-shell";
import { Providers } from "./providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LinksBridge",
  description: "Business acquisition marketplace",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} h-full antialiased`}
    >
      {/* Browser extensions can inject body attributes before React hydrates. */}
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[#F7F8F6] text-[#1A1F1C]"
      >
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
