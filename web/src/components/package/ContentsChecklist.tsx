"use client";

import clsx from "clsx";
import { Check, RotateCcw } from "lucide-react";
import { STOVE_ID, formatEuro, packageLines, removableLines } from "@/components/catalog/lookup";
import { ProductImage } from "@/components/product/ProductImage";
import { StoveNote } from "@/components/safety/CoWarning";
import { useCart } from "@/hooks/useCart";

/**
 * "Wat zit erin" met per onderdeel een knop "Heb ik al".
 * Mobiel eerst: grote knoppen (44 px), de hele knop is aantikbaar, de prijs verandert meteen mee
 * (koopbalk, prijs bovenaan, winkelwagen). De keuze wordt bewaard tot het pakket wordt besteld.
 */
export function ContentsChecklist() {
  const { removedItems, setRemoved, clearRemoved, ready } = useCart();
  const lines = packageLines();
  const credits = new Map(removableLines().map((r) => [r.product.id, r.creditCents]));
  const removed = new Set(ready ? removedItems : []);
  const saved = [...removed].reduce((s, id) => s + (credits.get(id) ?? 0), 0);
  const lastOne = lines.length - removed.size <= 1;

  return (
    <div>
      <div
        role="status"
        className={clsx(
          "flex flex-wrap items-center justify-between gap-3 rounded-[16px] px-4 py-3 text-[15px] sm:px-5",
          removed.size > 0 ? "bg-sage" : "bg-surface",
        )}
      >
        {removed.size > 0 ? (
          <>
            <span>
              <strong className="font-semibold">
                {removed.size} {removed.size === 1 ? "onderdeel" : "onderdelen"} eruit
              </strong>
              <span className="text-ink/70"> · {formatEuro(saved)} goedkoper</span>
            </span>
            <button
              type="button"
              onClick={clearRemoved}
              className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-pine hover:bg-surface"
            >
              <RotateCcw className="size-4" aria-hidden="true" /> Alles terugzetten
            </button>
          </>
        ) : (
          <span className="text-ink/75">Heb je iets al in huis? Tik op &quot;Heb ik al&quot;, dan gaat het eruit en betaal je minder.</span>
        )}
      </div>

      <ul className="mt-6 grid gap-x-12 gap-y-6 md:grid-cols-2 md:gap-y-8">
        {lines.map(({ product, quantity }) => {
          const credit = credits.get(product.id) ?? 0;
          const isRemoved = removed.has(product.id);
          const disabled = !isRemoved && lastOne;
          return (
            <li key={product.id} className="flex items-start gap-4 sm:gap-5">
              <ProductImage
                productId={product.id}
                className={clsx("w-20 transition-opacity sm:w-28", isRemoved && "opacity-40")}
                sizes="112px"
              />
              <div className="min-w-0 flex-1 pt-0.5">
                <p
                  className={clsx(
                    "hyphens-auto break-words text-base font-medium leading-snug",
                    isRemoved && "text-muted line-through decoration-ink/30",
                  )}
                >
                  <span className="tabular text-muted">{quantity}× </span>
                  {product.name}
                </p>
                <p className={clsx("mt-1 text-[15px] leading-relaxed text-ink/70", isRemoved && "hidden sm:block sm:opacity-50")}>
                  {product.description}
                </p>
                {product.id === STOVE_ID && !isRemoved && <StoveNote className="mt-3" />}
                {credit > 0 && (
                  <button
                    type="button"
                    aria-pressed={isRemoved}
                    aria-label={`${product.name}: heb ik al, ${formatEuro(credit)} minder`}
                    disabled={disabled}
                    onClick={() => setRemoved(product.id, !isRemoved)}
                    className={clsx(
                      "mt-3 inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors [touch-action:manipulation]",
                      isRemoved
                        ? "border-pine bg-pine text-white hover:bg-pine-deep"
                        : "border-ink/15 bg-surface text-ink hover:border-ink/40",
                      disabled && "cursor-not-allowed opacity-40",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={clsx(
                        "flex size-5 items-center justify-center rounded-[6px] border",
                        isRemoved ? "border-white/70 bg-white/15" : "border-ink/25",
                      )}
                    >
                      {isRemoved && <Check className="size-3.5" />}
                    </span>
                    Heb ik al
                    <span className={clsx("tabular", isRemoved ? "text-white/80" : "text-muted")}>− {formatEuro(credit)}</span>
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
