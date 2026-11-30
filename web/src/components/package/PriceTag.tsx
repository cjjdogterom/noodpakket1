import clsx from "clsx";
import { formatEuro, personsLabel, pkg, priceFor } from "@/components/catalog/lookup";

/** Pakketprijs voor een aantal personen, met de opbouw eronder: geen verborgen rekensommen. */
export function PriceTag({ persons, className, inverted = false }: { persons: number; className?: string; inverted?: boolean }) {
  const cents = priceFor(persons);
  return (
    <div className={className}>
      <p className="flex flex-wrap items-baseline gap-x-2" aria-live="polite">
        <span key={cents} className="price-tick font-display text-4xl font-extrabold leading-none sm:text-[2.6rem]">
          {formatEuro(cents)}
        </span>
        <span className={clsx("text-sm", inverted ? "text-sage" : "text-muted")}>incl. btw, voor {personsLabel(persons)}</span>
      </p>
      <p className={clsx("mt-1.5 font-mono text-[12px] leading-relaxed", inverted ? "text-sage/80" : "text-muted")}>
        {formatEuro(pkg.basePriceCents)} voor de eerste persoon
        {pkg.perPersonPriceCents > 0 && <>, + {formatEuro(pkg.perPersonPriceCents)} per extra persoon</>}
      </p>
    </div>
  );
}
