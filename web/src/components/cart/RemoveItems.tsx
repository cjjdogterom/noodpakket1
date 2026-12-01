"use client";

import { useState } from "react";
import clsx from "clsx";
import { Check } from "lucide-react";
import { formatEuro, removableLines, shortName } from "@/components/catalog/lookup";
import { ProductImage } from "@/components/product/ProductImage";
import { useCart } from "@/hooks/useCart";

/**
 * "Heb je iets al?": onderdelen uit het pakket halen voor een lagere prijs.
 * Elk aangevinkt onderdeel gaat eruit; de korting per onderdeel stelt de eigenaar in (admin → Pakket).
 * De server controleert en rekent de prijs opnieuw uit bij het afrekenen.
 */
export function RemoveItems({ className }: { className?: string }) {
  const { packageLine, setRemoved } = useCart();
  // Open/dicht bepaalt de klant zelf; aan- of uitvinken klapt de lijst nooit dicht.
  const [open, setOpen] = useState(() => (packageLine?.removedItems.length ?? 0) > 0);
  const lines = removableLines();
  if (!packageLine || lines.length === 0) return null;
  const removed = new Set(packageLine.removedItems);
  const savedCents = lines.reduce((s, l) => s + (removed.has(l.product.id) ? l.creditCents : 0), 0);
  const lastOne = lines.length - removed.size <= 1;

  return (
    <details
      className={clsx("group rounded-[16px] border border-line bg-surface", className)}
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-[15px] font-medium">Heb je iets hiervan al in huis?</span>
          <span className="block text-sm text-muted">
            {removed.size > 0
              ? `${removed.size} ${removed.size === 1 ? "onderdeel" : "onderdelen"} eruit, ${formatEuro(savedCents)} goedkoper`
              : "Haal het eruit, dan betaal je minder."}
          </span>
        </span>
        <span className="text-sm font-medium text-pine group-open:hidden">Kiezen</span>
        <span className="hidden text-sm font-medium text-pine group-open:inline">Sluiten</span>
      </summary>
      <ul className="divide-y divide-line border-t border-line">
        {lines.map(({ product, creditCents }) => {
          const isRemoved = removed.has(product.id);
          const disabled = !isRemoved && lastOne;
          return (
            <li key={product.id}>
              <label
                className={clsx(
                  "flex cursor-pointer items-center gap-3 px-5 py-3",
                  disabled && "cursor-not-allowed opacity-50",
                )}
              >
                <input
                  type="checkbox"
                  className="peer sr-only"
                  aria-label={`${shortName(product)} weglaten, ${formatEuro(creditCents)} korting`}
                  checked={isRemoved}
                  disabled={disabled}
                  onChange={(e) => setRemoved(product.id, e.target.checked)}
                />
                <span
                  aria-hidden="true"
                  className="flex size-5 shrink-0 items-center justify-center rounded-[6px] border border-ink/25 bg-white peer-checked:border-pine peer-checked:bg-pine peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-lamp"
                >
                  {isRemoved && <Check className="size-3.5 text-white" />}
                </span>
                <ProductImage productId={product.id} className="w-10 rounded-[10px]" inset="p-0.5" sizes="40px" />
                <span className={clsx("min-w-0 flex-1 text-[15px] leading-snug", isRemoved && "text-muted line-through")}>
                  {shortName(product)}
                </span>
                <span className="tabular whitespace-nowrap text-sm text-muted">− {formatEuro(creditCents)}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
