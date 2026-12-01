"use client";

import clsx from "clsx";
import { formatEuro, packagePrice } from "@/components/catalog/lookup";
import { useCart } from "@/hooks/useCart";

/** De prijs van het pakket, inclusief de korting voor onderdelen die je al hebt ("heb ik al"). */
export function PriceTag({ className, note = "incl. btw · gratis verzending" }: { className?: string; note?: string }) {
  const { removedItems, ready } = useCart();
  const removed = ready ? removedItems : [];
  const full = packagePrice();
  const cents = packagePrice(removed);
  return (
    <div className={clsx("leading-none", className)}>
      <p className="tabular text-[2rem] font-semibold tracking-[-0.03em]">
        {formatEuro(cents)}
        {cents < full && <span className="ml-2 align-middle text-base font-normal text-muted line-through">{formatEuro(full)}</span>}
      </p>
      <p className="mt-2 text-sm text-muted">
        {removed.length > 0 ? `zonder ${removed.length} ${removed.length === 1 ? "onderdeel" : "onderdelen"} · ` : ""}
        {note}
      </p>
    </div>
  );
}
