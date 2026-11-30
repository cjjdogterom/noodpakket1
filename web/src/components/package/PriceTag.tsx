import clsx from "clsx";
import { formatEuro, packagePrice } from "@/components/catalog/lookup";

/** De prijs van het ene pakket, voor het hele huishouden. */
export function PriceTag({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  const cents = packagePrice();
  return (
    <div className={className}>
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-display text-4xl font-extrabold leading-none sm:text-[2.6rem]">{formatEuro(cents)}</span>
        <span className={clsx("text-sm", inverted ? "text-sage" : "text-muted")}>incl. btw, voor je hele huishouden</span>
      </p>
      <p className={clsx("mt-1.5 font-mono text-[12px] leading-relaxed", inverted ? "text-sage/80" : "text-muted")}>
        Eten en water zitten er bewust niet in. Die voeg je toe bij de kassa, of koop je zelf.
      </p>
    </div>
  );
}
