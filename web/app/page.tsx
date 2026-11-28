import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { TOKEN_COOKIE } from "@/features/auth/session";
import CallToAction from "@/features/home/landing/components/CallToAction";
import Escrow from "@/features/home/landing/components/Escrow";
import Footer from "@/features/home/landing/components/Footer";
import Hero from "@/features/home/landing/components/Hero";
import HowItWorks from "@/features/home/landing/components/HowItWorks";
import Listings from "@/features/home/landing/components/Listings";
import Navbar from "@/features/home/landing/components/Navbar";
import Stats from "@/features/home/landing/components/Stats";
import Testimonials from "@/features/home/landing/components/Testimonials";

export default async function HomePage() {
  if ((await cookies()).has(TOKEN_COOKIE)) {
    redirect("/dashboard");
  }

  return (
    <div className="landing-page min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-harbor-900 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <Stats />
        <HowItWorks />
        <Listings />
        <Escrow />
        <Testimonials />
        <CallToAction />
      </main>
      <Footer />
    </div>
  );
}
