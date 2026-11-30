"use client";

import clsx from "clsx";
import { Lock, TriangleAlert, X } from "lucide-react";
import { bundleItems, findProduct, formatEuro } from "@/components/catalog/lookup";
import type { Bundle, ExtraItem } from "@/lib/types";
import { customBundlePrice, itemDeductionCents } from "./price";

interface PaklijstProps {
  bundle: Bundle;
  excluded: ReadonlySet<string>;
  onToggle: (productId: string) => void;
  /** Toon alleen deze producten (in deze volgorde); de rest wordt samengevat. */
  onlyIds?: string[];
  showWhy?: boolean;
  className?: string;
  footer?: React.ReactNode;
  headingLevel?: "h2" | "h3";
  /** Zelf toegevoegde producten (configurator). */
  extraItems?: readonly ExtraItem[];
  onRemoveExtra?: (productId: string) => void;
}

/**
 * De paklijst: het herkenbare element van de site. Een pakbon waarop je per item
 * aanvinkt wat je al in huis hebt; de prijs zakt direct mee.
 */
export function Paklijst({
  bundle,
  excluded,
  onToggle,
  onlyIds,
  showWhy = false,
  className,
  footer,
  headingLevel = "h2",
  extraItems = [],
  onRemoveExtra,
}: PaklijstProps) {
  const all = bundleItems(bundle);
  const shown = onlyIds
    ? onlyIds.flatMap((id) => all.filter((i) => i.product.id === id))
    : all;
  const hiddenCount = all.length - shown.length;
  const price = customBundlePrice(bundle, [...excluded], extraItems);
  const extras = price.extraItems.flatMap((e) => {
    const product = findProduct(e.productId);
    return product ? [{ product, quantity: e.quantity }] : [];
  });
  const Heading = headingLevel;

  return (
    <div className={clsx("slip-shadow", className)}>
      <div className="slip rounded-b-2xl px-5 pb-5 pt-7 sm:px-7">
        <div className="flex items-baseline justify-between gap-3 border-b-2 border-ink pb-3">
          <Heading className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-ink">
            Paklijst · {bundle.name}
          </Heading>
          <span className="font-mono text-xs text-muted">{bundle.persons}</span>
        </div>

        <p className="mt-3 text-sm text-muted">Vink aan wat je al in huis hebt.</p>

        <ul className="mt-2 divide-y divide-dashed divide-line">
          {shown.map(({ product, quantity }) => {
            const isExcluded = excluded.has(product.id);
            const optional = product.optionalInConfigurator;
            const id = `pk-${bundle.slug}-${product.id}`;
            const line = product.priceCents * quantity;
            return (
              <li key={product.id} className="py-2.5">
                <div className="flex items-start gap-3">
                  {optional ? (
                    <input
                      id={id}
                      type="checkbox"
                      checked={isExcluded}
                      onChange={() => onToggle(product.id)}
                      className="mt-0.5 size-5 shrink-0 cursor-pointer accent-pine"
                      aria-describedby={showWhy ? `${id}-why` : undefined}
                    />
                  ) : (
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center text-muted" title="Zit er altijd in">
                      <Lock className="size-3.5" aria-hidden="true" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-[13px] text-muted">{quantity}×</span>
                      {optional ? (
                        <label
                          htmlFor={id}
                          className={clsx(
                            "cursor-pointer text-[15px] leading-snug transition-colors",
                            isExcluded ? "strike-item text-muted" : "text-ink",
                          )}
                        >
                          {product.name}
                          {isExcluded && <span className="sr-only"> (heb ik al)</span>}
                        </label>
                      ) : (
                        <span className="text-[15px] leading-snug text-ink">
                          {product.name}
                          <span className="sr-only"> (zit er altijd in)</span>
                        </span>
                      )}
                      <span className="leader hidden sm:block" aria-hidden="true" />
                      <span
                        className={clsx(
                          "ml-auto shrink-0 whitespace-nowrap font-mono text-[13px]",
                          isExcluded ? "font-medium text-pine" : "text-muted",
                        )}
                      >
                        {isExcluded
                          ? `− ${formatEuro(itemDeductionCents(bundle, product.id))}`
                          : line === 0
                            ? "inbegrepen"
                            : formatEuro(line)}
                      </span>
                    </div>
                    {showWhy && (
                      <p id={`${id}-why`} className="mt-1 text-sm leading-relaxed text-muted">
                        <span className="font-bold text-ink/80">Waarom: </span>
                        {product.why}
                      </p>
                    )}
                    {product.id === "kooktoestel-cartouche" && !isExcluded && (
                      <p className="mt-1.5 flex items-start gap-1.5 text-sm font-bold leading-snug text-co">
                        <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                        Geleverd zonder gascassettes. Alleen gebruiken buiten of bij een open raam (koolmonoxide).
                      </p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {hiddenCount > 0 && (
          <p className="border-t border-dashed border-line pt-2.5 font-mono text-[13px] text-muted">
            + {hiddenCount} andere items in dit pakket
          </p>
        )}

        {extras.length > 0 && (
          <div className="mt-2 border-t-2 border-dashed border-ink/40 pt-3">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-pine">Zelf toegevoegd</p>
            <ul className="mt-1 divide-y divide-dashed divide-line">
              {extras.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-baseline gap-2 py-2">
                  <span className="font-mono text-[13px] text-pine">+{quantity}×</span>
                  <span className="min-w-0 text-[15px] leading-snug">{product.name}</span>
                  <span className="leader hidden sm:block" aria-hidden="true" />
                  <span className="ml-auto shrink-0 whitespace-nowrap font-mono text-[13px] text-muted">
                    {formatEuro(product.priceCents * quantity)}
                  </span>
                  {onRemoveExtra && (
                    <button
                      type="button"
                      onClick={() => onRemoveExtra(product.id)}
                      className="inline-flex size-7 shrink-0 items-center justify-center self-center rounded-full text-muted hover:bg-co-soft hover:text-co"
                      aria-label={`${product.name} weer weghalen`}
                    >
                      <X className="size-3.5" aria-hidden="true" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        <dl className="mt-3 space-y-1.5 border-t-2 border-ink pt-3 text-[15px]">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Pakketprijs</dt>
            <dd className="font-mono">{formatEuro(bundle.priceCents)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">
              Heb je al{price.excludedIds.length > 0 ? ` (${price.excludedIds.length})` : ""}
            </dt>
            <dd className="font-mono text-pine">
              {price.excludedIds.length > 0 ? `− ${formatEuro(bundle.priceCents - price.priceCents)}` : formatEuro(0)}
            </dd>
          </div>
          {extras.length > 0 && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Zelf toegevoegd</dt>
              <dd className="font-mono">+ {formatEuro(price.extrasCents)}</dd>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-4 pt-1">
            <dt className="font-bold">Jij betaalt</dt>
            <dd className="font-display text-3xl font-extrabold" aria-live="polite">
              <span key={price.unitCents} className="price-tick">
                {formatEuro(price.unitCents)}
              </span>
            </dd>
          </div>
        </dl>

        {price.floorReached && (
          <p className="mt-3 rounded-lg bg-lamp-soft px-3 py-2.5 text-sm leading-relaxed text-ink">
            Lager dan {formatEuro(price.floorCents)} gaat {bundle.name} niet: de tas, het inpakken en de verzending kosten
            ook geld. Heb je bijna alles al? Kies dan een lager startniveau en voeg alleen toe wat je mist.
          </p>
        )}

        {footer}
      </div>
    </div>
  );
}
