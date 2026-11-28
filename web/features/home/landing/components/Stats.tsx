import { stats } from "../data";

export default function Stats() {
  return (
    <section
      aria-label="LinkBridge in numbers"
      className="border-y border-mist-200 bg-[#F4F7FA]"
    >
      <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-y-6 px-5 py-8 sm:px-8 md:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-mist-200">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`text-center ${i > 0 ? "lg:pl-4" : ""}`}
          >
            <dd className="font-display text-2xl font-bold tracking-tight text-harbor-900 sm:text-3xl">
              {s.value}
            </dd>
            <dt className="mt-1 text-sm text-harbor-600">{s.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}
