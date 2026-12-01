// Server-side prijsberekening. Vertrouw nooit prijzen uit de client: de client stuurt
// alleen WAT er besteld wordt (aantal personen, extra's, abonnement), deze module bepaalt
// WAT het kost (incl. btw-splitsing). Pakketprijs en -inhoud komen uit lib/package.ts,
// precies zoals de frontend ze uitrekent.
import { nonAddableProductIds, PACKAGE_REF_ID, type Catalog, type ProductComponent } from "@/lib/catalog";
import { allocate, vatFromGross } from "@/lib/money";
import { packageItems, packagePriceCents, removablePackageItems } from "@/lib/package";
import type { CheckoutRequest, ExtraItem, PackageDef, Product, VatRate } from "@/lib/types";

/** Maximaal aantal verschillende extra producten per bestelling (na samenvoegen). */
export const MAX_EXTRA_ITEM_LINES = 30;
/** Maximaal aantal stuks per extra product (na samenvoegen van dubbele productIds). */
export const MAX_EXTRA_ITEM_QUANTITY = 50;
/** Verzendkosten (incl. btw). Nu gratis verzending; pas hier aan als dat verandert. */
export const SHIPPING_CENTS = 0;
export const SHIPPING_VAT_RATE: VatRate = 21;
/** Btw-tarief voor het abonnement "Altijd vers" (dienst/vervanging). */
export const SUBSCRIPTION_VAT_RATE: VatRate = 21;

export type PricingErrorCode =
  | "EMPTY_ORDER"
  | "PACKAGE_REQUIRED"
  | "MULTIPLE_PACKAGES"
  | "INVALID_PERSONS"
  | "UNKNOWN_PLAN"
  | "UNKNOWN_PRODUCT"
  | "PRODUCT_NOT_ADDABLE"
  | "TOO_MANY_EXTRAS"
  | "INVALID_QUANTITY"
  | "MULTIPLE_SUBSCRIPTIONS"
  | "ITEM_NOT_REMOVABLE"
  | "PACKAGE_EMPTY"
  | "UNKNOWN_LINE_TYPE";

export class PricingError extends Error {
  constructor(
    public readonly code: PricingErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "PricingError";
  }
}

export interface DiscountInput {
  code: string;
  percentOff?: number | null;
  amountOffCents?: number | null;
}

export interface QuoteLine {
  /**
   * "bundle"  = het noodpakket (refId = PACKAGE_REF_ID). De databasewaarde blijft 'bundle', zodat
   *             het bestaande schema (check op order_items.line_type) ongewijzigd werkt.
   * "product" = een extra los product (upsell), direct na de pakketregel.
   * "subscription" = eerste termijn van Altijd vers.
   */
  lineType: "bundle" | "subscription" | "product";
  refId: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  totalCents: number;
  /** Deel van totalCents dat onder 9% btw valt. */
  gross9Cents: number;
  /** Deel van totalCents dat onder 21% btw valt. */
  gross21Cents: number;
  vatCents: number;
  /** Voorraadcomponenten voor de hele regel (FEFO en fulfilment tellen deze over alle regels op). */
  components: ProductComponent[];
  /** Alleen bij het pakket: onderdelen die de klant heeft weggelaten ("heb ik al"). */
  excludedProductIds?: string[];
}

export interface Quote {
  lines: QuoteLine[];
  /** Aantal personen van het pakket in deze bestelling. */
  persons: number;
  /** Som van alle regels (goederen + eerste abonnementstermijn). */
  subtotalCents: number;
  discountCents: number;
  discountCode: string | null;
  shippingCents: number;
  totalCents: number;
  vat9Cents: number;
  vat21Cents: number;
  vatCents: number;
  subscription: { planId: string; name: string; priceCents: number; interval: string } | null;
}

export interface ConfiguredExtra {
  product: Product;
  quantity: number;
  /** Losse prijs × aantal, incl. btw. */
  totalCents: number;
}

export interface ConfiguredPackage {
  persons: number;
  /** packagePriceCents(pkg, persons), zonder extra's. */
  priceCents: number;
  /** packageItems(pkg, persons): de inhoud van het pakket voor dit aantal personen. */
  items: ProductComponent[];
  /** Bruto-aandeel per btw-tarief op basis van de losse prijzen van de inhoud. */
  weights: { 9: number; 21: number };
  /** Extra losse producten, samengevoegd per productId en gesorteerd. */
  extras: ConfiguredExtra[];
  /** Weggelaten onderdelen ("heb ik al"), in de volgorde van het pakket. */
  removed: string[];
}

/**
 * Controleert de weggelaten onderdelen: elk moet in het pakket zitten en een korting hebben (weglaatbaar),
 * en er moet minstens één onderdeel overblijven. Geeft ze terug in de volgorde van het pakket, zonder dubbelen.
 */
export function validateRemovedItems(pkg: PackageDef, removed: readonly string[] = []): string[] {
  if (removed.length === 0) return [];
  const removable = new Set(removablePackageItems(pkg).map((i) => i.productId));
  const wanted = new Set(removed);
  for (const id of wanted) {
    if (!removable.has(id)) throw new PricingError("ITEM_NOT_REMOVABLE", `Dit onderdeel kun je niet uit het pakket halen: ${id}`);
  }
  if (wanted.size >= pkg.items.length) throw new PricingError("PACKAGE_EMPTY", "Er moet minstens één onderdeel in het pakket blijven.");
  return pkg.items.map((i) => i.productId).filter((id) => wanted.has(id));
}

/** Voegt dubbele productIds samen (aantallen opgeteld) en sorteert op productId. */
export function mergeExtraItems(extraItems: readonly ExtraItem[] | undefined): ExtraItem[] {
  const totals = new Map<string, number>();
  for (const item of extraItems ?? []) totals.set(item.productId, (totals.get(item.productId) ?? 0) + item.quantity);
  return [...totals.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([productId, quantity]) => ({ productId, quantity }));
}

/** Mag dit product als losse extra besteld worden? (niet de tas, niet gratis producten) */
export function isAddableProduct(product: Product): boolean {
  return !nonAddableProductIds.has(product.id) && product.priceCents > 0;
}

/** Het aantal personen moet een geheel getal tussen pkg.minPersons en pkg.maxPersons zijn. Nooit stil afronden. */
export function assertPersons(pkg: PackageDef, persons: unknown): asserts persons is number {
  if (typeof persons !== "number" || !Number.isInteger(persons) || persons < pkg.minPersons || persons > pkg.maxPersons) {
    throw new PricingError(
      "INVALID_PERSONS",
      `Het aantal personen moet een heel getal van ${pkg.minPersons} tot en met ${pkg.maxPersons} zijn.`,
    );
  }
}

export function packageLineName(pkg: PackageDef, persons: number): string {
  return `${pkg.name} (${persons} ${persons === 1 ? "persoon" : "personen"})`;
}

/**
 * Het pakket voor `persons` personen plus de extra's:
 *   pakket  = packagePriceCents(pkg, persons), btw naar rato van de losse prijzen van packageItems;
 *   extra's = Σ(losse prijs × aantal), elk tegen het eigen btw-tarief, bovenop het pakket.
 * Extra's mogen elk product zijn behalve nonAddableProductIds (de tas) en producten met prijs 0,
 * ook als het product al in het pakket zit (dan komt het er bovenop).
 */
export function configurePackage(
  pkg: PackageDef,
  persons: number,
  catalog: Catalog,
  extraItems: readonly ExtraItem[] = [],
  removedItems: readonly string[] = [],
): ConfiguredPackage {
  assertPersons(pkg, persons);
  const removed = validateRemovedItems(pkg, removedItems);

  const items: ProductComponent[] = [];
  const weights = { 9: 0, 21: 0 };
  for (const item of packageItems(pkg, persons, removed)) {
    const product = catalog.products.get(item.productId);
    if (!product) {
      throw new PricingError("UNKNOWN_PRODUCT", `Het pakket verwijst naar een onbekend product: ${item.productId}`);
    }
    items.push({ productId: item.productId, quantity: item.quantity });
    weights[product.vatRate] += product.priceCents * item.quantity;
  }

  const merged = mergeExtraItems(extraItems);
  if (merged.length > MAX_EXTRA_ITEM_LINES) {
    throw new PricingError("TOO_MANY_EXTRAS", `Je kunt maximaal ${MAX_EXTRA_ITEM_LINES} verschillende extra producten toevoegen.`);
  }
  const extras: ConfiguredExtra[] = [];
  for (const extra of merged) {
    const product = catalog.products.get(extra.productId);
    if (!product) throw new PricingError("UNKNOWN_PRODUCT", `Onbekend product: ${extra.productId}`);
    if (!isAddableProduct(product)) {
      throw new PricingError("PRODUCT_NOT_ADDABLE", `${product.name} kun je niet los toevoegen.`);
    }
    if (!Number.isInteger(extra.quantity) || extra.quantity < 1 || extra.quantity > MAX_EXTRA_ITEM_QUANTITY) {
      throw new PricingError("INVALID_QUANTITY", `Aantal extra ${product.name} moet tussen 1 en ${MAX_EXTRA_ITEM_QUANTITY} liggen.`);
    }
    extras.push({ product, quantity: extra.quantity, totalCents: product.priceCents * extra.quantity });
  }

  return { persons, priceCents: packagePriceCents(pkg, persons, removed), items, weights, extras, removed };
}

function splitByRate(totalCents: number, weights: { 9: number; 21: number }) {
  const split = allocate(totalCents, { "21": weights[21], "9": weights[9] });
  return { gross9: split["9"], gross21: split["21"] };
}

export function buildQuote(request: Pick<CheckoutRequest, "lines">, catalog: Catalog, discount?: DiscountInput | null): Quote {
  if (!request.lines.length) throw new PricingError("EMPTY_ORDER", "Je winkelwagen is leeg.");

  const pkg = catalog.pkg;
  const lines: QuoteLine[] = [];
  let persons: number | null = null;
  let subscription: Quote["subscription"] = null;

  for (const line of request.lines) {
    if (line.type === "package") {
      if (persons !== null) throw new PricingError("MULTIPLE_PACKAGES", "Je kunt maar één noodpakket per bestelling afrekenen.");
      const configured = configurePackage(pkg, line.persons, catalog, line.extraItems ?? [], line.removedItems ?? []);
      persons = configured.persons;

      const { gross9, gross21 } = splitByRate(configured.priceCents, configured.weights);
      lines.push({
        lineType: "bundle",
        refId: PACKAGE_REF_ID,
        name:
          configured.removed.length > 0
            ? `${packageLineName(pkg, configured.persons)}, zonder ${configured.removed
                .map((id) => catalog.products.get(id)?.name ?? id)
                .join(", ")}`
            : packageLineName(pkg, configured.persons),
        quantity: 1,
        unitPriceCents: configured.priceCents,
        totalCents: configured.priceCents,
        gross9Cents: gross9,
        gross21Cents: gross21,
        vatCents: vatFromGross(gross9, 9) + vatFromGross(gross21, 21),
        components: configured.items,
        excludedProductIds: configured.removed,
      });
      // Extra's als eigen regels direct na het pakket: eigen btw-tarief, eigen voorraadcomponent.
      for (const extra of configured.extras) {
        const { product, quantity, totalCents } = extra;
        lines.push({
          lineType: "product",
          refId: product.id,
          name: `${product.name} (extra bij ${pkg.name})`,
          quantity,
          unitPriceCents: product.priceCents,
          totalCents,
          gross9Cents: product.vatRate === 9 ? totalCents : 0,
          gross21Cents: product.vatRate === 21 ? totalCents : 0,
          vatCents: vatFromGross(totalCents, product.vatRate),
          components: [{ productId: product.id, quantity }],
        });
      }
    } else if (line.type === "subscription") {
      if (subscription) {
        throw new PricingError("MULTIPLE_SUBSCRIPTIONS", "Je kunt maar één abonnement per bestelling afsluiten.");
      }
      const plan = catalog.plans.get(line.plan);
      if (!plan) throw new PricingError("UNKNOWN_PLAN", `Onbekend abonnement: ${line.plan}`);
      subscription = { planId: plan.id, name: plan.name, priceCents: plan.priceCents, interval: plan.interval };
      lines.push({
        lineType: "subscription",
        refId: plan.id,
        name: `${plan.name}: eerste termijn`,
        quantity: 1,
        unitPriceCents: plan.priceCents,
        totalCents: plan.priceCents,
        gross9Cents: SUBSCRIPTION_VAT_RATE === 9 ? plan.priceCents : 0,
        gross21Cents: SUBSCRIPTION_VAT_RATE === 21 ? plan.priceCents : 0,
        vatCents: vatFromGross(plan.priceCents, SUBSCRIPTION_VAT_RATE),
        components: [],
      });
    } else {
      // Alleen bereikbaar zonder validatie (bijv. een oude winkelwagen met bundle-/addon-regels).
      throw new PricingError("UNKNOWN_LINE_TYPE", "Deze bestelregel wordt niet (meer) ondersteund. Stel je pakket opnieuw samen.");
    }
  }

  // Elke bestelling bevat het pakket: alleen extra's of alleen een abonnement kan niet.
  if (persons === null) {
    throw new PricingError(
      "PACKAGE_REQUIRED",
      "Een bestelling bevat altijd het noodpakket. Extra's en het abonnement Altijd vers kun je alleen samen met het pakket bestellen.",
    );
  }

  // Korting geldt alleen voor goederen (pakket en extra's), niet voor het abonnement.
  const goods = lines.filter((l) => l.lineType !== "subscription");
  const goods9 = goods.reduce((s, l) => s + l.gross9Cents, 0);
  const goods21 = goods.reduce((s, l) => s + l.gross21Cents, 0);
  const goodsTotal = goods9 + goods21;

  let discountCents = 0;
  if (discount) {
    if (discount.percentOff) discountCents = Math.round((goodsTotal * discount.percentOff) / 100);
    else if (discount.amountOffCents) discountCents = discount.amountOffCents;
    discountCents = Math.min(Math.max(discountCents, 0), goodsTotal);
  }
  const discountSplit = allocate(discountCents, { "21": goods21, "9": goods9 });

  const sub9 = lines.filter((l) => l.lineType === "subscription").reduce((s, l) => s + l.gross9Cents, 0);
  const sub21 = lines.filter((l) => l.lineType === "subscription").reduce((s, l) => s + l.gross21Cents, 0);

  const shippingCents = SHIPPING_CENTS;
  const net9 = goods9 - discountSplit["9"] + sub9 + (SHIPPING_VAT_RATE === 9 ? shippingCents : 0);
  const net21 = goods21 - discountSplit["21"] + sub21 + (SHIPPING_VAT_RATE === 21 ? shippingCents : 0);

  const subtotalCents = lines.reduce((s, l) => s + l.totalCents, 0);
  const totalCents = subtotalCents - discountCents + shippingCents;
  const vat9Cents = vatFromGross(net9, 9);
  const vat21Cents = vatFromGross(net21, 21);

  return {
    lines,
    persons,
    subtotalCents,
    discountCents,
    discountCode: discount && discountCents > 0 ? discount.code : null,
    shippingCents,
    totalCents,
    vat9Cents,
    vat21Cents,
    vatCents: vat9Cents + vat21Cents,
    subscription,
  };
}
