import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, Flame } from "lucide-react";
import type { Bundle } from "@/lib/types";
import { bundleItems, formatEuro, hasCookingStove, itemCount, waterLiters } from "./lookup";

const badges: Partial<Record<Bundle["slug"], string>> = {
  "gezin-72": "Meest gekozen",
  "zonder-stroom-gas": "Ook als het gas uitvalt",
};

export function BundleCard({
  bundle,
  headingLevel = "h3",
  featured = false,
}: {
  bundle: Bundle;
  headingLevel?: "h2" | "h3";
  featured?: boolean;
}) {
  const Heading = headingLevel;
  const liters = waterLiters(bundle);
  const badge = featured ? badges[bundle.slug] : undefined;
  const preview = featured ? bundleItems(bundle).filter((i) => i.product.priceCents > 0).slice(0, 6) : [];

  return (
    <article
      className={clsx(
        "group relative flex flex-col rounded-2xl border-2 bg-surface transition-colors",
        featured ? "border-pine p-6 sm:p-8" : "border-line p-6 hover:border-pine/50",
      )}
    >
      {badge && (
        <span className="absolute -top-3 left-6 rounded-full bg-pine px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-white sm:left-8">
          {badge}
        </span>
      )}
      <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">{bundle.persons}</p>
      <Heading className={clsx("mt-2 font-display font-extrabold leading-tight", featured ? "text-3xl sm:text-4xl" : "text-2xl")}>
        <Link href={`/pakketten/${bundle.slug}`} className="after:absolute after:inset-0 after:rounded-2xl">
          {bundle.name}
        </Link>
      </Heading>
      <p className={clsx("mt-2 leading-relaxed text-muted", featured ? "text-[17px]" : "text-[15px]")}>{bundle.subtitle}</p>

      {featured && preview.length > 0 && (
        <ul className="mt-5 grid gap-x-6 gap-y-1.5 text-[15px] sm:grid-cols-2">
          {preview.map(({ product, quantity }) => (
            <li key={product.id} className="flex gap-2">
              <span className="w-7 shrink-0 font-mono text-[13px] text-muted">{quantity}×</span>
              <span className="text-ink/85">{product.name}</span>
            </li>
          ))}
        </ul>
      )}

      <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-[13px] text-ink/80">
        <li>{itemCount(bundle)} soorten items</li>
        {liters > 0 && <li>{liters.toLocaleString("nl-NL")} L houdbaar water</li>}
        {hasCookingStove(bundle) && (
          <li className="inline-flex items-center gap-1.5">
            <Flame className="size-3.5" aria-hidden="true" /> met gasbrander
          </li>
        )}
      </ul>

      <div className="mt-auto flex items-end justify-between gap-3 pt-6">
        <p>
          <span className="sr-only">Prijs: </span>
          <span className={clsx("font-display font-extrabold", featured ? "text-4xl" : "text-3xl")}>
            {formatEuro(bundle.priceCents)}
          </span>
        </p>
        <span className="inline-flex items-center gap-1 text-[15px] font-bold text-pine group-hover:underline" aria-hidden="true">
          Bekijk wat erin zit <ArrowRight className="size-4" />
        </span>
      </div>
    </article>
  );
}
