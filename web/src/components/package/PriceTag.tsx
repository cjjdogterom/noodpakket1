import clsx from "clsx";
import { formatEuro, packagePrice } from "@/components/catalog/lookup";

/** De prijs van het ene pakket, voor het hele huishouden. */
export function PriceTag({ className, note = "incl. btw, voor je hele huishouden" }: { className?: string; note?: string }) {
  const cents = packagePrice();
  return (
    <div className={clsx("leading-none", className)}>
      <p className="tabular text-[2rem] font-semibold tracking-[-0.03em]">{formatEuro(cents)}</p>
      <p className="mt-2 text-sm text-muted">{note}</p>
    </div>
  );
}
