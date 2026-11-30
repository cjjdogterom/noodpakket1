// Server-side prijsberekening. Vertrouw nooit prijzen uit de client: de client stuurt
// alleen WAT er besteld wordt, deze module bepaalt WAT het kost (incl. btw-splitsing).
import { nonAddableProductIds, type Catalog, type ProductComponent } from "@/lib/catalog";
import { allocate, vatFromGross } from "@/lib/money";
import type { Bundle, CheckoutRequest, ExtraItem, Product, VatRate } from "@/lib/types";

/** Korting op de losse prijs van weggelaten producten (85% van de losse prijs gaat eraf). */
export const EXCLUSION_CREDIT_FACTOR = 0.85;
/** Een pakket wordt nooit goedkoper dan dit deel van de pakketprijs. */
export const MIN_BUNDLE_PRICE_FACTOR = 0.4;
/** Maximaal aantal verschillende extra producten per pakketregel ("zelf bouwen"). */
export const MAX_EXTRA_ITEM_LINES = 30;
/** Maximaal aantal stuks per extra product (na samenvoegen van dubbele productIds). */
export const MAX_EXTRA_ITEM_QUANTITY = 50;
/** Verzendkosten (incl. btw). Nu gratis verzending; pas hier aan als dat verandert. */
export const SHIPPING_CENTS = 0;
export const SHIPPING_VAT_RATE: VatRate = 21;
/** Btw-tarief voor het abonnement "Altijd vers" (dienst/vervanging). */
export const SUBSCRIPTION_VAT_RATE: VatRate = 21;

export class PricingError extends Error {
  constructor(
    public readonly code:
      | "EMPTY_ORDER"
      | "UNKNOWN_BUNDLE"
      | "UNKNOWN_ADDON"
      | "UNKNOWN_PLAN"
      | "UNKNOWN_PRODUCT"
      | "PRODUCT_NOT_IN_BUNDLE"
      | "PRODUCT_NOT_OPTIONAL"
      | "PRODUCT_NOT_ADDABLE"
      | "PRODUCT_EXCLUDED_AND_EXTRA"
      | "TOO_MANY_EXTRAS"
      | "MULTIPLE_SUBSCRIPTIONS"
      | "SUBSCRIPTION_REQUIRES_BUNDLE"
      | "INVALID_QUANTITY",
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
  /** "product" = extra los product bij een pakket (zelf bouwen), direct na de pakketregel. */
  lineType: "bundle" | "addon" | "subscription" | "product";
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
  excludedProductIds: string[];
  /** Voorraadcomponenten voor de hele regel (al vermenigvuldigd met quantity). */
  components: ProductComponent[];
}

export interface Quote {
  lines: QuoteLine[];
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
  /** Aantal per pakket (dus nog niet vermenigvuldigd met het aantal pakketten). */
  quantity: number;
  /** Losse prijs × aantal, incl. btw. */
  totalCents: number;
}

export interface ConfiguredBundle {
  /** Prijs van het pakketdeel (na weglaten, met ondergrens), ZONDER extra's. */
  unitPriceCents: number;
  /** Pakketdeel + extra's: wat één samengesteld pakket in totaal kost. */
  totalUnitPriceCents: number;
  excludedProductIds: string[];
  /** Inhoud van één pakket na weglaten (zonder extra's). */
  items: ProductComponent[];
  /** Bruto-aandeel per btw-tarief op basis van de losse prijzen van de inhoud. */
  weights: { 9: number; 21: number };
  /** Extra losse producten per pakket, samengevoegd per productId en gesorteerd. */
  extras: ConfiguredExtra[];
  /** True als er iets is weggelaten of toegevoegd ("op maat"). */
  customized: boolean;
}

/** Voegt dubbele productIds samen (aantallen opgeteld) en sorteert op productId. */
export function mergeExtraItems(extraItems: readonly ExtraItem[] | undefined): ExtraItem[] {
  const totals = new Map<string, number>();
  for (const item of extraItems ?? []) totals.set(item.productId, (totals.get(item.productId) ?? 0) + item.quantity);
  return [...totals.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([productId, quantity]) => ({ productId, quantity }));
}

/**
 * Configuratorregel:
 *   pakketdeel = pakketprijs − Σ(losse prijs × aantal van weggelaten producten) × 0,85
 *                met een minimum van 40% van de pakketprijs;
 *   extra's    = Σ(losse prijs × aantal van elk extra product), bovenop het pakketdeel.
 * Alleen producten met optionalInConfigurator=true mogen worden weggelaten. Extra's mogen
 * elk bestaand product zijn behalve nonAddableProductIds (de tas), ook producten die al in
 * het pakket zitten (die komen er dan bovenop), maar niet een product dat tegelijk is weggelaten.
 */
export function configureBundle(
  bundle: Bundle,
  excludeProductIds: string[],
  catalog: Catalog,
  extraItems: readonly ExtraItem[] = [],
): ConfiguredBundle {
  const excluded = [...new Set(excludeProductIds)];
  let looseValueExcluded = 0;

  for (const productId of excluded) {
    const product = catalog.products.get(productId);
    if (!product) {
      throw new PricingError("UNKNOWN_PRODUCT", `Onbekend product: ${productId}`);
    }
    const item = bundle.items.find((i) => i.productId === productId);
    if (!item) {
      throw new PricingError("PRODUCT_NOT_IN_BUNDLE", `${product.name} zit niet in het pakket ${bundle.name}.`);
    }
    if (!product.optionalInConfigurator) {
      throw new PricingError("PRODUCT_NOT_OPTIONAL", `${product.name} hoort altijd in het pakket en kan niet worden weggelaten.`);
    }
    looseValueExcluded += product.priceCents * item.quantity;
  }

  const deduction = Math.round(looseValueExcluded * EXCLUSION_CREDIT_FACTOR);
  const minimum = Math.ceil(bundle.priceCents * MIN_BUNDLE_PRICE_FACTOR);
  const unitPriceCents = Math.max(bundle.priceCents - deduction, minimum);

  const items: ProductComponent[] = [];
  const weights = { 9: 0, 21: 0 };
  for (const item of bundle.items) {
    if (excluded.includes(item.productId)) continue;
    const product = catalog.products.get(item.productId);
    if (!product) {
      throw new PricingError("UNKNOWN_PRODUCT", `Pakket ${bundle.slug} verwijst naar onbekend product ${item.productId}`);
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
    if (nonAddableProductIds.has(product.id) || product.priceCents <= 0) {
      throw new PricingError("PRODUCT_NOT_ADDABLE", `${product.name} kun je niet los toevoegen.`);
    }
    if (excluded.includes(product.id)) {
      throw new PricingError(
        "PRODUCT_EXCLUDED_AND_EXTRA",
        `${product.name} kan niet tegelijk weggelaten én extra toegevoegd worden.`,
      );
    }
    if (!Number.isInteger(extra.quantity) || extra.quantity < 1 || extra.quantity > MAX_EXTRA_ITEM_QUANTITY) {
      throw new PricingError("INVALID_QUANTITY", `Aantal extra ${product.name} moet tussen 1 en ${MAX_EXTRA_ITEM_QUANTITY} liggen.`);
    }
    extras.push({ product, quantity: extra.quantity, totalCents: product.priceCents * extra.quantity });
  }

  return {
    unitPriceCents,
    totalUnitPriceCents: unitPriceCents + extras.reduce((s, e) => s + e.totalCents, 0),
    excludedProductIds: excluded.sort(),
    items,
    weights,
    extras,
    customized: excluded.length > 0 || extras.length > 0,
  };
}

function assertQuantity(quantity: number) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 25) {
    throw new PricingError("INVALID_QUANTITY", "Aantal moet tussen 1 en 25 liggen.");
  }
}

function splitByRate(totalCents: number, weights: { 9: number; 21: number }) {
  const split = allocate(totalCents, { "21": weights[21], "9": weights[9] });
  return { gross9: split["9"], gross21: split["21"] };
}

export function buildQuote(request: Pick<CheckoutRequest, "lines">, catalog: Catalog, discount?: DiscountInput | null): Quote {
  if (!request.lines.length) throw new PricingError("EMPTY_ORDER", "Je winkelwagen is leeg.");

  const lines: QuoteLine[] = [];
  let subscription: Quote["subscription"] = null;

  for (const line of request.lines) {
    if (line.type === "bundle") {
      assertQuantity(line.quantity);
      const bundle = catalog.bundles.get(line.slug);
      if (!bundle) throw new PricingError("UNKNOWN_BUNDLE", `Onbekend pakket: ${line.slug}`);
      const configured = configureBundle(bundle, line.excludeProductIds ?? [], catalog, line.extraItems ?? []);
      const totalCents = configured.unitPriceCents * line.quantity;
      const { gross9, gross21 } = splitByRate(totalCents, configured.weights);
      lines.push({
        lineType: "bundle",
        refId: bundle.slug,
        name: configured.customized ? `${bundle.name} (op maat)` : bundle.name,
        quantity: line.quantity,
        unitPriceCents: configured.unitPriceCents,
        totalCents,
        gross9Cents: gross9,
        gross21Cents: gross21,
        vatCents: vatFromGross(gross9, 9) + vatFromGross(gross21, 21),
        excludedProductIds: configured.excludedProductIds,
        components: configured.items.map((i) => ({ productId: i.productId, quantity: i.quantity * line.quantity })),
      });
      // Extra's als eigen regels direct na het pakket: eigen btw-tarief, eigen voorraadcomponent.
      // Aantallen gelden per pakket, dus × het aantal pakketten op deze regel.
      for (const extra of configured.extras) {
        const quantity = extra.quantity * line.quantity;
        const extraTotal = extra.product.priceCents * quantity;
        lines.push({
          lineType: "product",
          refId: extra.product.id,
          name: `${extra.product.name} (extra bij ${bundle.name})`,
          quantity,
          unitPriceCents: extra.product.priceCents,
          totalCents: extraTotal,
          gross9Cents: extra.product.vatRate === 9 ? extraTotal : 0,
          gross21Cents: extra.product.vatRate === 21 ? extraTotal : 0,
          vatCents: vatFromGross(extraTotal, extra.product.vatRate),
          excludedProductIds: [],
          components: [{ productId: extra.product.id, quantity }],
        });
      }
    } else if (line.type === "addon") {
      assertQuantity(line.quantity);
      const addOn = catalog.addOns.get(line.id);
      if (!addOn) throw new PricingError("UNKNOWN_ADDON", `Onbekende toevoeging: ${line.id}`);
      const totalCents = addOn.priceCents * line.quantity;
      const gross9 = addOn.vatRate === 9 ? totalCents : 0;
      const gross21 = addOn.vatRate === 21 ? totalCents : 0;
      lines.push({
        lineType: "addon",
        refId: addOn.id,
        name: addOn.name,
        quantity: line.quantity,
        unitPriceCents: addOn.priceCents,
        totalCents,
        gross9Cents: gross9,
        gross21Cents: gross21,
        vatCents: vatFromGross(totalCents, addOn.vatRate),
        excludedProductIds: [],
        components: (catalog.addOnComponents[addOn.id] ?? []).map((c) => ({
          productId: c.productId,
          quantity: c.quantity * line.quantity,
        })),
      });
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
        excludedProductIds: [],
        components: [],
      });
    }
  }

  if (subscription && !lines.some((l) => l.lineType === "bundle")) {
    throw new PricingError(
      "SUBSCRIPTION_REQUIRES_BUNDLE",
      "Het abonnement Altijd vers kun je alleen samen met een pakket afsluiten.",
    );
  }

  // Korting geldt alleen voor goederen (pakketten en toevoegingen), niet voor het abonnement.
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
