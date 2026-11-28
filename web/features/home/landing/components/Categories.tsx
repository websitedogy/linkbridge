import { Building2, Cog, Cpu, Layers, Truck, Wrench } from "lucide-react";
import type { ComponentType } from "react";
import { categories, type CategoryId } from "../data";

const icons: Record<
  CategoryId,
  ComponentType<{ size?: number; strokeWidth?: number }>
> = {
  equipment: Cog,
  vehicles: Truck,
  electronics: Cpu,
  property: Building2,
  materials: Layers,
  services: Wrench,
};

// Different tiles carry different weight: the biggest categories get the most room.
const layout: Record<CategoryId, string> = {
  equipment: "lg:col-span-3 lg:row-span-2 bg-harbor-900 text-white",
  vehicles: "lg:col-span-3 bg-span-600 text-white",
  electronics: "lg:col-span-3 bg-white border border-mist-200",
  property: "lg:col-span-2 bg-beacon-100",
  materials: "lg:col-span-2 bg-white border border-mist-200",
  services: "lg:col-span-2 bg-mist-200",
};

export default function Categories() {
  return (
    <section
      id="categories"
      className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28"
    >
      <div className="max-w-2xl">
        <h2 className="text-4xl font-semibold sm:text-5xl">
          Find it, or list it, in six categories.
        </h2>
        <p className="mt-4 text-lg text-harbor-600">
          From a single laptop to a 20-tonne lot of steel, every listing is
          checked before it goes live.
        </p>
      </div>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:auto-rows-[minmax(180px,auto)]">
        {categories.map((c) => {
          const Icon = icons[c.id];
          const dark = c.id === "equipment" || c.id === "vehicles";
          const big = c.id === "equipment";
          return (
            <li
              key={c.id}
              className={`group relative flex flex-col justify-between rounded-3xl p-6 sm:p-7 ${layout[c.id]}`}
            >
              <div className="flex items-start justify-between gap-4">
                <span
                  className={`grid h-12 w-12 place-items-center rounded-2xl ${
                    dark ? "bg-white/10" : "bg-harbor-900/[0.06]"
                  }`}
                >
                  <Icon size={24} strokeWidth={1.7} />
                </span>
                <span
                  className={`text-sm font-medium ${dark ? "text-white/70" : "text-harbor-600"}`}
                >
                  {c.count}
                </span>
              </div>
              <div className={big ? "mt-24 lg:mt-0" : "mt-10"}>
                <h3
                  className={`font-semibold ${big ? "text-3xl sm:text-4xl" : "text-2xl"}`}
                >
                  <a
                    href="#listings"
                    className="after:absolute after:inset-0 after:rounded-3xl"
                  >
                    {c.name}
                  </a>
                </h3>
                <p
                  className={`mt-2 max-w-sm ${dark ? "text-white/75" : "text-harbor-600"}`}
                >
                  {c.blurb}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
