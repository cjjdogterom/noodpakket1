"use client";

import clsx from "clsx";
import { Lock, TriangleAlert } from "lucide-react";
import { bundleItems, formatEuro } from "@/components/catalog/lookup";
import type { Bundle } from "@/lib/types";
import { configuredBundlePrice, itemDeductionCents } from "./price";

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
}: PaklijstProps) {
  const all = bundleItems(bundle);
  const shown = onlyIds
    ? onlyIds.flatMap((id) => all.filter((i) => i.product.id === id))
    : all;
  const hiddenCount = all.length - shown.length;
  const price = configuredBundlePrice(bundle, [...excluded]);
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
                        Geleverd zonder gascartouche. Alleen gebruiken buiten of bij een open raam (koolmonoxide).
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
          <div className="flex items-baseline justify-between gap-4 pt-1">
            <dt className="font-bold">Jij betaalt</dt>
            <dd className="font-display text-3xl font-extrabold" aria-live="polite">
              <span key={price.priceCents} className="price-tick">
                {formatEuro(price.priceCents)}
              </span>
            </dd>
          </div>
        </dl>

        {price.floorReached && (
          <p className="mt-3 rounded-lg bg-lamp-soft px-3 py-2.5 text-sm leading-relaxed text-ink">
            Lager dan {formatEuro(price.floorCents)} gaat dit pakket niet: de tas, de inpak en de verzending kosten ook
            geld. Heb je bijna alles al? Dan zijn losse add-ons misschien handiger.
          </p>
        )}

        {footer}
      </div>
    </div>
  );
}
