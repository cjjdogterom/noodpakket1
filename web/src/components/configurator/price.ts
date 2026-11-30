// Prijsberekening voor de configurator "Bouw je eigen pakket".
// De server rekent met precies dezelfde regel; die prijs is leidend bij het afrekenen.
//
// Regel (per pakket):
//   pakketprijs − Σ(losse prijs × aantal van uitgevinkte producten met optionalInConfigurator) × 0,85,
//   met als minimum 40% van de pakketprijs,
//   PLUS Σ(losse prijs × aantal) van elk extra item.
// Afronding gelijk aan de server: aftrek Math.round, minimum Math.ceil.
import { findProduct } from "@/components/catalog/lookup";
import type { Bundle, Cents, ExtraItem } from "@/lib/types";

export const EXCLUDE_FACTOR = 0.85;
export const MIN_PRICE_RATIO = 0.4;

/** Grenzen voor extra items (gelijk aan de servervalidatie). */
export const EXTRA_MIN_QTY = 1;
export const EXTRA_MAX_QTY = 50;
export const EXTRA_MAX_LINES = 30;
/** Producten die je niet los kunt bijbestellen. */
export const NOT_ADDABLE = new Set(["tas-noodpakket"]);

export interface ConfiguredPrice {
  /** Pakketdeel na weglaten (incl. ondergrens), incl. btw. */
  priceCents: Cents;
  /** Wat er volgens de regel van de pakketprijs af gaat (vóór de ondergrens). */
  deductionCents: Cents;
  /** Ondergrens: 40% van de pakketprijs. */
  floorCents: Cents;
  floorReached: boolean;
  /** Alleen geldige ids: in het pakket én weglaatbaar. */
  excludedIds: string[];
}

export interface CustomPrice extends ConfiguredPrice {
  /** Som van de extra items tegen de losse prijs. */
  extrasCents: Cents;
  /** Opgeschoonde extra items (geldig, samengevoegd, binnen de grenzen). */
  extraItems: ExtraItem[];
  /** Prijs van één pakket op maat: pakketdeel + extra's. */
  unitCents: Cents;
}

export function isAddable(productId: string): boolean {
  const product = findProduct(productId);
  return !NOT_ADDABLE.has(productId) && product !== undefined && product.priceCents > 0;
}

/**
 * Een product kan niet tegelijk weggevinkt én extra toegevoegd zijn (de server weigert dat).
 * Bij een conflict wint de toevoeging: die is bewuster gekozen.
 */
export function withoutConflicts(excludeProductIds: readonly string[], extraItems: readonly ExtraItem[]): string[] {
  const extraIds = new Set(extraItems.map((e) => e.productId));
  return [...new Set(excludeProductIds)].filter((id) => !extraIds.has(id));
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

/**
 * Schoont extra items op: alleen bestaande, bij te bestellen producten; aantallen
 * samengevoegd en begrensd op 1–50; maximaal 30 regels. Volgorde blijft behouden.
 */
export function sanitizeExtras(raw: ReadonlyArray<{ productId: unknown; quantity: unknown }>): ExtraItem[] {
  const merged = new Map<string, number>();
  for (const r of raw) {
    if (typeof r?.productId !== "string" || !isAddable(r.productId)) continue;
    const q = Math.round(Number(r.quantity));
    if (!Number.isFinite(q) || q < EXTRA_MIN_QTY) continue;
    merged.set(r.productId, (merged.get(r.productId) ?? 0) + q);
  }
  return [...merged.entries()]
    .slice(0, EXTRA_MAX_LINES)
    .map(([productId, quantity]) => ({ productId, quantity: Math.min(quantity, EXTRA_MAX_QTY) }));
}

export function extrasTotalCents(extraItems: readonly ExtraItem[]): Cents {
  return extraItems.reduce((sum, e) => sum + (findProduct(e.productId)?.priceCents ?? 0) * e.quantity, 0);
}

/** Volledige prijs van één pakket op maat (pakketdeel + extra's). */
export function customBundlePrice(
  bundle: Bundle,
  excludeProductIds: readonly string[],
  extraItems: ReadonlyArray<ExtraItem> = [],
): CustomPrice {
  const extras = sanitizeExtras(extraItems);
  const base = configuredBundlePrice(bundle, withoutConflicts(excludeProductIds, extras));
  const extrasCents = extrasTotalCents(extras);
  return { ...base, extrasCents, extraItems: extras, unitCents: base.priceCents + extrasCents };
}

/** Compacte, deelbare notatie voor extra's in de URL: "id:aantal,id:aantal". */
export function encodeExtras(extraItems: readonly ExtraItem[]): string {
  return extraItems.map((e) => `${e.productId}:${e.quantity}`).join(",");
}

export function decodeExtras(value: string | undefined | null): ExtraItem[] {
  if (!value) return [];
  return sanitizeExtras(
    value
      .split(",")
      .slice(0, 100)
      .map((part) => {
        const [productId, qty] = part.split(":");
        return { productId: productId?.trim(), quantity: qty === undefined ? 1 : Number(qty) };
      }),
  );
}
