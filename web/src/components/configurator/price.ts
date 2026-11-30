// Indicatieve prijsberekening voor de "Heb je al?"-configurator.
// De server rekent met dezelfde regel; die prijs is leidend bij het afrekenen.
//
// Regel: pakketprijs − (som van de losse prijzen van weggelaten items × 0,85),
// maar nooit lager dan 40% van de pakketprijs.
import { findProduct } from "@/components/catalog/lookup";
import type { Bundle, Cents } from "@/lib/types";

export const EXCLUDE_FACTOR = 0.85;
export const MIN_PRICE_RATIO = 0.4;

export interface ConfiguredPrice {
  /** Prijs na weglaten, incl. btw. */
  priceCents: Cents;
  /** Wat er volgens de regel van de pakketprijs af gaat (vóór de ondergrens). */
  deductionCents: Cents;
  /** Ondergrens: 40% van de pakketprijs. */
  floorCents: Cents;
  floorReached: boolean;
  /** Alleen geldige ids: in het pakket én weglaatbaar. */
  excludedIds: string[];
}

/** Ids die de klant mag weglaten (optionalInConfigurator) en die in dit pakket zitten. */
export function excludableIds(bundle: Bundle): string[] {
  return bundle.items
    .filter((i) => findProduct(i.productId)?.optionalInConfigurator)
    .map((i) => i.productId);
}

/** Wat er van de pakketprijs af gaat als je één item (alle stuks) weglaat. */
export function itemDeductionCents(bundle: Bundle, productId: string): Cents {
  const item = bundle.items.find((i) => i.productId === productId);
  const product = findProduct(productId);
  if (!item || !product) return 0;
  return Math.round(product.priceCents * item.quantity * EXCLUDE_FACTOR);
}

export function configuredBundlePrice(bundle: Bundle, excludeProductIds: readonly string[]): ConfiguredPrice {
  const allowed = new Set(excludableIds(bundle));
  const excludedIds = [...new Set(excludeProductIds)].filter((id) => allowed.has(id));

  const looseRemoved = excludedIds.reduce((sum, id) => {
    const item = bundle.items.find((i) => i.productId === id);
    const product = findProduct(id);
    return item && product ? sum + product.priceCents * item.quantity : sum;
  }, 0);

  const deductionCents = Math.round(looseRemoved * EXCLUDE_FACTOR);
  const floorCents = Math.ceil(bundle.priceCents * MIN_PRICE_RATIO); // zelfde afronding als de server
  const raw = bundle.priceCents - deductionCents;

  return {
    priceCents: Math.max(raw, floorCents),
    deductionCents,
    floorCents,
    floorReached: raw <= floorCents && excludedIds.length > 0,
    excludedIds,
  };
}
