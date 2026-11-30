import Link from "next/link";
import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import type { Bundle } from "@/lib/types";
import { levelTheme } from "./levels";
import { bundleItems, formatEuro, levelDiff, levelIndex, previousBundle, shortName } from "./lookup";

/**
 * Niveaukaart: laat zien waar het niveau om draait en wat het méér heeft dan het vorige
 * (berekend uit de catalogus). `compact` kort de lijst in voor de homepage.
 */
export function BundleCard({
  bundle,
  headingLevel = "h3",
  compact = false,
}: {
  bundle: Bundle;
  headingLevel?: "h2" | "h3";
  compact?: boolean;
}) {
  const Heading = headingLevel;
  const prev = previousBundle(bundle);
  const theme = levelTheme[bundle.slug];
  const ThemeIcon = theme.icon;
  const highlight = !!bundle.highlight;

  const lines = prev
    ? levelDiff(prev, bundle).map((d) => ({ id: d.product.id, name: shortName(d.product), to: d.to, from: d.from }))
    : bundleItems(bundle)
        .filter((i) => i.product.priceCents > 0)
        .map((i) => ({ id: i.product.id, name: shortName(i.product), to: i.quantity, from: 0 }));
  const limit = compact ? 5 : lines.length;
  const shown = lines.slice(0, limit);
  const rest = lines.length - shown.length;

  return (
    <article
      className={clsx(
        "group relative flex flex-col rounded-2xl border-2 bg-surface p-5 transition-colors sm:p-6",
        highlight ? "border-pine shadow-[0_0_0_4px_var(--color-sage)]" : "border-line hover:border-pine/50",
      )}
    >
      {highlight && (
        <span className="absolute -top-3 left-5 rounded-full bg-pine px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-white sm:left-6">
          Onze aanrader
        </span>
      )}
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
        Niveau {levelIndex(bundle.slug) + 1}
      </p>
      <p className="mt-3 inline-flex items-center gap-2 text-[15px] font-bold text-pine">
        <span className="inline-flex size-7 items-center justify-center rounded-lg bg-sage">
          <ThemeIcon className="size-4" aria-hidden="true" />
        </span>
        {theme.theme}
      </p>
      <Heading className="mt-2 font-display text-3xl font-extrabold leading-none">
        <Link href={`/pakketten/${bundle.slug}`} className="after:absolute after:inset-0 after:rounded-2xl">
          {bundle.name}
        </Link>
      </Heading>
      <p className="mt-2 text-[15px] leading-relaxed text-ink/75">{theme.question}</p>

      <p className="mt-4">
        <span className="sr-only">Prijs: </span>
        <span className="font-display text-3xl font-extrabold">{formatEuro(bundle.priceCents)}</span>
        <span className="mt-0.5 block text-sm text-muted">{bundle.persons}, incl. btw</span>
      </p>

      <div className="mt-4 border-t-2 border-dashed border-line pt-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          {prev ? `Alles uit ${prev.name}, plus:` : "Hier begin je mee:"}
        </p>
        <ul className="mt-2 space-y-1.5 text-[15px] leading-snug">
          {shown.map((l) => (
            <li key={l.id} className="flex gap-2">
              <span className="w-8 shrink-0 text-right font-mono text-[13px] text-pine">{l.to}×</span>
              <span className="min-w-0">
                {l.name}
                {l.from > 0 && <span className="text-muted"> (was {l.from})</span>}
              </span>
            </li>
          ))}
        </ul>
        {rest > 0 && <p className="mt-1.5 pl-10 text-sm text-muted">en nog {rest} meer</p>}
      </div>

      <span
        className="mt-auto inline-flex items-center gap-1 pt-6 text-[15px] font-bold text-pine group-hover:underline"
        aria-hidden="true"
      >
        Bekijk {bundle.name} <ArrowRight className="size-4" />
      </span>
    </article>
  );
}

/** Vier niveaus naast elkaar, van Basis naar Max. */
export function LevelGrid({
  bundles,
  headingLevel = "h3",
  compact = false,
}: {
  bundles: Bundle[];
  headingLevel?: "h2" | "h3";
  compact?: boolean;
}) {
  return (
    <div className="grid gap-6 pt-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4 xl:gap-5">
      {bundles.map((b) => (
        <BundleCard key={b.slug} bundle={b} headingLevel={headingLevel} compact={compact} />
      ))}
    </div>
  );
}
