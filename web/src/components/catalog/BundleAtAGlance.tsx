import { CalendarCheck, Droplets, Package, Soup, Wheat } from "lucide-react";
import type { Bundle } from "@/lib/types";
import { categoryMeta } from "./categories";
import { bundleItems, bundleStats, groupByCategory } from "./lookup";

/** Compact overzicht van alles wat in een pakket zit, per categorie, met kerncijfers. */
export function BundleAtAGlance({ bundle }: { bundle: Bundle }) {
  const stats = bundleStats(bundle);
  const groups = groupByCategory(bundleItems(bundle));
  const nl = (n: number) => n.toLocaleString("nl-NL");

  const facts = [
    { icon: Droplets, value: `${nl(stats.liters)} L`, label: "houdbaar drinkwater" },
    { icon: Wheat, value: `${nl(stats.kcal)} kcal`, label: `in ${stats.rations} noodrantsoenen` },
    ...(stats.warmMeals ? [{ icon: Soup, value: String(stats.warmMeals), label: "warme maaltijden" }] : []),
    { icon: Package, value: String(stats.pieces), label: `spullen (${stats.kinds} soorten)` },
    ...(stats.minShelfLifeYears ? [{ icon: CalendarCheck, value: `${stats.minShelfLifeYears}+ jaar`, label: "minimaal houdbaar" }] : []),
  ];

  return (
    <div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {facts.map(({ icon: Icon, value, label }) => (
          <div key={label} className="rounded-2xl border-2 border-line bg-surface p-4">
            <Icon className="size-5 text-pine" aria-hidden="true" />
            <dd className="mt-2 font-display text-2xl font-extrabold leading-none">{value}</dd>
            <dt className="mt-1 text-sm text-muted">{label}</dt>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map(([category, list]) => {
          const meta = categoryMeta[category];
          const Icon = meta.icon;
          return (
            <section key={category} className="rounded-2xl border-2 border-line bg-surface p-4">
              <h3 className="flex items-center gap-2 font-bold">
                <span className="inline-flex size-7 items-center justify-center rounded-lg bg-sage text-pine">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {meta.label}
              </h3>
              <ul className="mt-3 space-y-1.5 text-[15px]">
                {list.map(({ product, quantity }) => (
                  <li key={product.id} className="flex gap-2">
                    <span className="w-9 shrink-0 text-right font-mono text-sm text-muted">{quantity}×</span>
                    <a href={`#item-${product.id}`} className="hover:text-pine hover:underline">
                      {product.name}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
