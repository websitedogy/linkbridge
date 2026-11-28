import Link from "next/link";
import type { LegalPolicy } from "@/features/legal/policies";

export function LegalPage({ policy }: { policy: LegalPolicy }) {
  return (
    <article className="mx-auto max-w-4xl">
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-500"
      >
        <Link href="/" className="font-medium text-[#0B4FA8] hover:underline">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span>Policies</span>
      </nav>

      <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <span className="inline-flex rounded-full bg-[#EAF1FC] px-3 py-1 text-xs font-semibold text-[#0B2E71]">
          Linkbridge · Legal
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#0D2236] sm:text-4xl">
          {policy.title}
        </h1>
        <p className="mt-3 max-w-2xl leading-7 text-slate-600">
          {policy.description}
        </p>
        <p className="mt-5 text-sm font-medium text-slate-500">
          Effective date: <time dateTime="2026-11-26">November 26, 2026</time>
        </p>
        <p className="mt-5 border-t border-slate-100 pt-5 leading-7 text-slate-700">
          {policy.intro}
        </p>
      </header>

      <nav
        aria-label="On this page"
        className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <h2 className="text-sm font-semibold text-[#0D2236]">On this page</h2>
        <ol className="mt-3 grid gap-2 sm:grid-cols-2">
          {policy.sections.map((section, index) => (
            <li key={section.title}>
              <a
                href={`#section-${index + 1}`}
                className="block rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-[#EAF6EC] hover:text-[#076B2C]"
              >
                {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5 sm:px-8">
        {policy.sections.map((section, index) => (
          <section
            key={section.title}
            id={`section-${index + 1}`}
            className="scroll-mt-28 py-6 sm:py-7"
          >
            <h2 className="text-lg font-semibold text-[#0D2236] sm:text-xl">
              {section.title}
            </h2>
            {section.paragraphs?.map((paragraph) => (
              <p
                key={paragraph}
                className="mt-3 break-words leading-7 text-slate-600"
              >
                {paragraph}
              </p>
            ))}
            {section.bullets ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-slate-600 marker:text-[#087F32]">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </div>

      <aside className="mt-5 flex flex-col gap-4 rounded-2xl border border-[#CFE5D4] bg-[#EAF6EC] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h2 className="font-semibold text-[#076B2C]">Need help?</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Contact Linkbridge about this policy or your account.
          </p>
        </div>
        <a
          href="mailto:taxlinkbridge@gmail.com"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[#087F32] px-5 text-sm font-semibold text-white transition hover:bg-[#076B2C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4FA8]"
        >
          Email support
        </a>
      </aside>
    </article>
  );
}
