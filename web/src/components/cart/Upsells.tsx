"use client";

import { useState } from "react";
import clsx from "clsx";
import { Plus } from "lucide-react";
import { STOVE_ID, formatEuro, shortName, upsellOffers, type UpsellOffer } from "@/components/catalog/lookup";
import { Stepper } from "@/components/package/Stepper";
import { ProductImage } from "@/components/product/ProductImage";
import { StoveNote } from "@/components/safety/CoWarning";
import { MAX_EXTRA_QTY, useCart } from "@/hooks/useCart";

function useExtraQty() {
  const { packageLine, setExtra } = useCart();
  const qty = (id: string) => packageLine?.extraItems.find((e) => e.productId === id)?.quantity ?? 0;
  return { qty, setExtra };
}

const addBtn =
  "inline-flex h-10 items-center gap-1.5 rounded-full border border-ink/15 bg-surface px-4 text-[15px] font-medium leading-none text-ink transition-[border-color,transform] duration-200 hover:border-pine hover:text-pine active:scale-[0.98]";

function UpsellCard({ offer }: { offer: UpsellOffer }) {
  const { qty, setExtra } = useExtraQty();
  const { product, pitch } = offer;
  const q = qty(product.id);
  const name = shortName(product);

  return (
    <li className="flex flex-col">
      <ProductImage
        productId={product.id}
        sizes="(min-width: 1280px) 280px, (min-width: 640px) 30vw, 45vw"
        className={clsx("ring-2 ring-inset transition-shadow", q > 0 ? "ring-pine" : "ring-transparent")}
      />
      <div className="mt-3 flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
        <h3 className="min-w-0 hyphens-auto break-words font-medium leading-snug">{name}</h3>
        <span className="tabular shrink-0 text-muted">{formatEuro(product.priceCents)}</span>
      </div>
      {pitch && pitch !== product.name && <p className="mt-1 text-sm leading-relaxed text-ink/65">{pitch}</p>}
      {product.id === STOVE_ID && <StoveNote className="mt-3" size="sm" />}
      <div className="mt-auto flex min-h-12 items-center pt-4">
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
          />
        ) : (
          <button type="button" onClick={() => setExtra(product.id, 1)} className={addBtn}>
            <Plus className="size-4" aria-hidden="true" /> Toevoegen
            <span className="sr-only">: {name}</span>
          </button>
        )}
      </div>
    </li>
  );
}

/** Het upsell-blok in de winkelwagen: tegels met de extra's die de eigenaar in de admin koos. */
export function UpsellCards({ className }: { className?: string }) {
  const { packageLine } = useCart();
  const offers = upsellOffers();
  if (!packageLine || offers.length === 0) return null;

  return (
    <section aria-labelledby="upsell-titel" className={className}>
      <h2 id="upsell-titel" className="text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
        Maak je pakket compleet
      </h2>
      <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted">
        Eten en water zitten niet in het pakket. Voeg toe wat je nog mist, tegen de gewone prijs per stuk.
      </p>
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:gap-x-6 xl:grid-cols-4">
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
    <section aria-labelledby="upsell-compact-titel" className={clsx("border-t border-line pt-5", className)}>
      <h3 id="upsell-compact-titel" className="text-sm font-medium text-muted">
        Nog iets toevoegen?
      </h3>
      <ul className="mt-3 space-y-3">
        {visible.map(({ product }) => {
          const q = qty(product.id);
          const name = shortName(product);
          return (
            <li key={product.id}>
              <div className="flex items-center gap-3">
                <ProductImage productId={product.id} className="w-11 rounded-[10px]" inset="p-0.5" sizes="44px" />
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium leading-snug">{name}</p>
                  <p className="tabular text-xs text-muted">{formatEuro(product.priceCents)}</p>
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
                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-pine hover:text-pine"
                    aria-label={`${name} toevoegen (${formatEuro(product.priceCents)})`}
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              {product.id === STOVE_ID && <StoveNote size="sm" className="mt-1.5" />}
            </li>
          );
        })}
      </ul>
      {hidden > 0 && (
        <button type="button" onClick={() => setShowAll(true)} className="mt-3 text-sm font-medium text-pine underline underline-offset-4">
          Toon nog {hidden} extra&apos;s
        </button>
      )}
    </section>
  );
}
