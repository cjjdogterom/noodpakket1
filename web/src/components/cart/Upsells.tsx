"use client";

import { useState } from "react";
import clsx from "clsx";
import { Plus, TriangleAlert } from "lucide-react";
import { STOVE_ID, formatEuro, shortName, upsellOffers, type UpsellOffer } from "@/components/catalog/lookup";
import { Stepper } from "@/components/package/Stepper";
import { MAX_EXTRA_QTY, useCart } from "@/hooks/useCart";

/** Bij het gasstel altijd: zonder gascassettes, en de koolmonoxide-waarschuwing. */
function StoveNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div className={clsx("flex gap-2 rounded-lg bg-co-soft text-co", compact ? "mt-1.5 px-2.5 py-1.5 text-xs" : "mt-3 px-3 py-2.5 text-sm")}>
      <TriangleAlert className={clsx("shrink-0", compact ? "mt-px size-3.5" : "mt-0.5 size-4")} aria-hidden="true" />
      {compact ? (
        <p className="leading-snug">
          <strong>Zonder gascassettes.</strong> Alleen buiten of bij een open raam gebruiken (koolmonoxide).
        </p>
      ) : (
        <p className="leading-snug">
          <strong>Geleverd zonder gascassettes.</strong> Koolmonoxide: gebruik het gasstel alleen buiten of bij een wijd
          open raam, nooit in een dichte ruimte en nooit als verwarming.
        </p>
      )}
    </div>
  );
}

function useExtraQty() {
  const { packageLine, setExtra } = useCart();
  const qty = (id: string) => packageLine?.extraItems.find((e) => e.productId === id)?.quantity ?? 0;
  return { qty, setExtra };
}

function UpsellCard({ offer }: { offer: UpsellOffer }) {
  const { qty, setExtra } = useExtraQty();
  const { product, pitch } = offer;
  const q = qty(product.id);
  const name = shortName(product);

  return (
    <li
      className={clsx(
        "flex flex-col rounded-2xl border-2 bg-surface p-5 transition-colors",
        q > 0 ? "border-pine" : "border-line",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-bold leading-snug">{product.name}</h3>
        <span className="shrink-0 font-mono text-[14px]">{formatEuro(product.priceCents)}</span>
      </div>
      <p className="mt-1.5 text-[15px] leading-relaxed text-ink/80">{pitch}</p>
      {product.id === STOVE_ID && <StoveNotice />}
      <div className="mt-auto flex min-h-12 items-center justify-between gap-3 pt-4">
        {q > 0 ? (
          <>
            <Stepper
              value={q}
              min={0}
              max={MAX_EXTRA_QTY}
              onChange={(n) => setExtra(product.id, n)}
              label={`Aantal ${name}`}
              size="sm"
              decreaseLabel={q === 1 ? `${name} weghalen` : `Eén ${name} minder`}
              increaseLabel={`Eén ${name} meer`}
            />
            <span className="font-mono text-[13px] text-muted">{formatEuro(product.priceCents * q)}</span>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setExtra(product.id, 1)}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-pine px-4 py-2.5 text-[15px] font-bold leading-none text-pine hover:bg-sage"
          >
            <Plus className="size-4" aria-hidden="true" /> Toevoegen
            <span className="sr-only">: {name}</span>
          </button>
        )}
      </div>
    </li>
  );
}

/** Het upsell-blok in de winkelwagen: kaarten met de extra's die de eigenaar in de admin koos. */
export function UpsellCards({ className }: { className?: string }) {
  const { packageLine } = useCart();
  const offers = upsellOffers();
  if (!packageLine || offers.length === 0) return null;

  return (
    <section aria-labelledby="upsell-titel" className={className}>
      <h2 id="upsell-titel" className="font-display text-2xl font-extrabold sm:text-3xl">
        Maak je pakket compleet
      </h2>
      <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-ink/80">
        Niet nodig voor het 72-uursadvies, wel handig. Je betaalt de gewone losse prijs per stuk. Sla gerust over wat je
        al hebt.
      </p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {offers.map((o) => (
          <UpsellCard key={o.productId} offer={o} />
        ))}
      </ul>
    </section>
  );
}

const COMPACT_VISIBLE = 3;

/** Compacte versie op de afrekenpagina, boven de betaalknop. */
export function UpsellCompact({ className }: { className?: string }) {
  const { packageLine } = useCart();
  const { qty, setExtra } = useExtraQty();
  const [showAll, setShowAll] = useState(false);
  const offers = upsellOffers();
  if (!packageLine || offers.length === 0) return null;

  // Toegevoegde extra's eerst, zodat je ze hier ook kunt aanpassen.
  const sorted = [...offers].sort((a, b) => Number(qty(b.productId) > 0) - Number(qty(a.productId) > 0));
  const visible = showAll ? sorted : sorted.slice(0, Math.max(COMPACT_VISIBLE, sorted.filter((o) => qty(o.productId) > 0).length));
  const hidden = sorted.length - visible.length;

  return (
    <section aria-labelledby="upsell-compact-titel" className={clsx("border-t-2 border-dashed border-line pt-4", className)}>
      <h3 id="upsell-compact-titel" className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-muted">
        Maak je pakket compleet
      </h3>
      <ul className="mt-2 divide-y divide-dashed divide-line">
        {visible.map(({ product }) => {
          const q = qty(product.id);
          const name = shortName(product);
          return (
            <li key={product.id} className="py-2">
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-bold leading-snug">{name}</p>
                  <p className="font-mono text-xs text-muted">{formatEuro(product.priceCents)}</p>
                </div>
                {q > 0 ? (
                  <Stepper
                    value={q}
                    min={0}
                    max={MAX_EXTRA_QTY}
                    onChange={(n) => setExtra(product.id, n)}
                    label={`Aantal ${name}`}
                    size="sm"
                    decreaseLabel={q === 1 ? `${name} weghalen` : `Eén ${name} minder`}
                    increaseLabel={`Eén ${name} meer`}
                    className="gap-1"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setExtra(product.id, 1)}
                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-pine text-pine hover:bg-sage"
                    aria-label={`${name} toevoegen (${formatEuro(product.priceCents)})`}
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              {product.id === STOVE_ID && <StoveNotice compact />}
            </li>
          );
        })}
      </ul>
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="mt-1 text-sm font-bold text-pine underline underline-offset-4"
        >
          Toon nog {hidden} extra&apos;s
        </button>
      )}
    </section>
  );
}
