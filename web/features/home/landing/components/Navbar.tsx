import Link from "next/link";
import Logo from "./Logo";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-mist-200 bg-mist-50">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-8"
      >
        <Link href="/" aria-label="LinkBridge home">
          <Logo />
        </Link>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            href="/login"
            className="inline-flex min-h-10 items-center justify-center rounded-full border border-harbor-300 px-3 text-sm font-medium text-harbor-900 transition-colors hover:bg-mist-200 sm:px-5 sm:text-[0.95rem]"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="inline-flex min-h-10 items-center justify-center rounded-full bg-harbor-900 px-3 text-sm font-medium text-white transition-colors hover:bg-span-600 sm:px-5 sm:text-[0.95rem]"
          >
            Create account
          </Link>
        </div>
      </nav>
    </header>
  );
}
