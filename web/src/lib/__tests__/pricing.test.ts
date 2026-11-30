import { describe, expect, it } from "vitest";
import { addOns, bundles, products, subscriptionPlans } from "@/data/catalog";
import { getCatalog } from "@/lib/catalog";
import { allocate, centsToMollieValue, mollieValueToCents, vatFromGross } from "@/lib/money";
import {
  buildQuote,
  configureBundle,
  EXCLUSION_CREDIT_FACTOR,
  MIN_BUNDLE_PRICE_FACTOR,
  PricingError,
  SHIPPING_CENTS,
} from "@/lib/pricing/quote";
import type { Bundle, CheckoutRequest } from "@/lib/types";

// Alle verwachte bedragen worden uit catalog.ts afgeleid: geen hardcoded prijzen.
const catalog = getCatalog();
const productById = new Map(products.map((p) => [p.id, p]));

function optionalItems(bundle: Bundle) {
  return bundle.items.filter((i) => productById.get(i.productId)!.optionalInConfigurator);
}
function fixedItems(bundle: Bundle) {
  return bundle.items.filter((i) => !productById.get(i.productId)!.optionalInConfigurator);
}
function looseValue(items: Bundle["items"]) {
  return items.reduce((s, i) => s + productById.get(i.productId)!.priceCents * i.quantity, 0);
}
function expectedConfiguredPrice(bundle: Bundle, excluded: Bundle["items"]) {
  const deduction = Math.round(looseValue(excluded) * EXCLUSION_CREDIT_FACTOR);
  return Math.max(bundle.priceCents - deduction, Math.ceil(bundle.priceCents * MIN_BUNDLE_PRICE_FACTOR));
}
function rateWeights(items: Bundle["items"]) {
  const w = { 9: 0, 21: 0 };
  for (const i of items) {
    const p = productById.get(i.productId)!;
    w[p.vatRate] += p.priceCents * i.quantity;
  }
  return w;
}
const bundleLine = (slug: Bundle["slug"], quantity = 1, excludeProductIds: string[] = []) =>
  ({ type: "bundle", slug, quantity, excludeProductIds }) as const;

describe("geld-hulpfuncties", () => {
  it("rekent btw terug uit een bruto bedrag", () => {
    expect(vatFromGross(121, 21)).toBe(21);
    expect(vatFromGross(109, 9)).toBe(9);
    expect(vatFromGross(0, 21)).toBe(0);
    // afronding op hele centen
    expect(vatFromGross(100, 21)).toBe(Math.round((100 * 21) / 121));
  });

  it("verdeelt zonder afrondingsverlies", () => {
    const r = allocate(1000, { a: 1, b: 1, c: 1 });
    expect(r.a + r.b + r.c).toBe(1000);
    expect(allocate(7, { x: 0, y: 0 })).toEqual({ x: 7, y: 0 });
  });

  it("zet centen om naar Mollie-notatie en terug", () => {
    expect(centsToMollieValue(8995)).toBe("89.95");
    expect(centsToMollieValue(5)).toBe("0.05");
    expect(mollieValueToCents("89.95")).toBe(8995);
    expect(mollieValueToCents("12.5")).toBe(1250);
    expect(() => centsToMollieValue(1.5)).toThrow();
  });
});

describe("pakketten zonder aanpassing", () => {
  it.each(bundles.map((b) => [b.slug, b] as const))("%s kost de pakketprijs uit de catalogus", (_slug, bundle) => {
    const quote = buildQuote({ lines: [bundleLine(bundle.slug, 2)] }, catalog);
    const line = quote.lines[0];
    expect(line.unitPriceCents).toBe(bundle.priceCents);
    expect(line.totalCents).toBe(bundle.priceCents * 2);
    expect(quote.totalCents).toBe(bundle.priceCents * 2 + SHIPPING_CENTS);
    expect(line.gross9Cents + line.gross21Cents).toBe(line.totalCents);
  });

  it("splitst de btw per regel naar rato van de losse prijzen (9% voedsel/water, 21% overig)", () => {
    for (const bundle of bundles) {
      const quote = buildQuote({ lines: [bundleLine(bundle.slug)] }, catalog);
      const line = quote.lines[0];
      const w = rateWeights(bundle.items);
      const expected9 = (bundle.priceCents * w[9]) / (w[9] + w[21]);
      expect(Math.abs(line.gross9Cents - expected9)).toBeLessThanOrEqual(1);
      expect(quote.vat9Cents).toBe(vatFromGross(line.gross9Cents, 9));
      expect(quote.vat21Cents).toBe(vatFromGross(line.gross21Cents, 21));
      expect(quote.vatCents).toBe(quote.vat9Cents + quote.vat21Cents);
      // Elk pakket bevat zowel voedsel/water als overige artikelen.
      expect(line.gross9Cents).toBeGreaterThan(0);
      expect(line.gross21Cents).toBeGreaterThan(0);
    }
  });

  it("levert voorraadcomponenten vermenigvuldigd met het aantal", () => {
    const bundle = bundles[0];
    const quote = buildQuote({ lines: [bundleLine(bundle.slug, 3)] }, catalog);
    expect(quote.lines[0].components).toEqual(bundle.items.map((i) => ({ productId: i.productId, quantity: i.quantity * 3 })));
  });
});

describe("configurator", () => {
  it("trekt 85% van de losse prijs × aantal af per weggelaten product", () => {
    for (const bundle of bundles) {
      const excluded = optionalItems(bundle).slice(0, 2);
      const configured = configureBundle(bundle, excluded.map((i) => i.productId), catalog);
      expect(configured.unitPriceCents).toBe(expectedConfiguredPrice(bundle, excluded));
      expect(configured.items.map((i) => i.productId)).not.toContain(excluded[0].productId);
    }
  });

  it("gaat nooit onder 40% van de pakketprijs", () => {
    for (const bundle of bundles) {
      const allOptional = optionalItems(bundle);
      const configured = configureBundle(bundle, allOptional.map((i) => i.productId), catalog);
      const minimum = Math.ceil(bundle.priceCents * MIN_BUNDLE_PRICE_FACTOR);
      expect(configured.unitPriceCents).toBe(expectedConfiguredPrice(bundle, allOptional));
      expect(configured.unitPriceCents).toBeGreaterThanOrEqual(minimum);
      if (Math.round(looseValue(allOptional) * EXCLUSION_CREDIT_FACTOR) > bundle.priceCents - minimum) {
        expect(configured.unitPriceCents).toBe(minimum);
      }
    }
  });

  it("negeert dubbele uitsluitingen", () => {
    const bundle = bundles[0];
    const id = optionalItems(bundle)[0].productId;
    expect(configureBundle(bundle, [id, id], catalog).unitPriceCents).toBe(configureBundle(bundle, [id], catalog).unitPriceCents);
  });

  it("weigert het weglaten van verplichte producten (optionalInConfigurator=false)", () => {
    const bundle = bundles.find((b) => fixedItems(b).length > 0)!;
    const fixed = fixedItems(bundle)[0].productId;
    expect(() => buildQuote({ lines: [bundleLine(bundle.slug, 1, [fixed])] }, catalog)).toThrowError(
      expect.objectContaining({ code: "PRODUCT_NOT_OPTIONAL" }),
    );
  });

  it("weigert producten die niet in het pakket zitten of niet bestaan", () => {
    const bundle = bundles[0];
    const notInBundle = products.find((p) => !bundle.items.some((i) => i.productId === p.id))!;
    expect(() => configureBundle(bundle, [notInBundle.id], catalog)).toThrowError(expect.objectContaining({ code: "PRODUCT_NOT_IN_BUNDLE" }));
    expect(() => configureBundle(bundle, ["bestaat-niet"], catalog)).toThrowError(expect.objectContaining({ code: "UNKNOWN_PRODUCT" }));
  });

  it("weegt de btw-splitsing na weglaten alleen over de overgebleven inhoud", () => {
    const bundle = bundles[0];
    const foodOrWater = bundle.items.filter((i) => productById.get(i.productId)!.vatRate === 9 && productById.get(i.productId)!.optionalInConfigurator);
    const quote = buildQuote({ lines: [bundleLine(bundle.slug, 1, foodOrWater.map((i) => i.productId))] }, catalog);
    const remaining = bundle.items.filter((i) => !foodOrWater.includes(i));
    if (rateWeights(remaining)[9] === 0) expect(quote.lines[0].gross9Cents).toBe(0);
    expect(quote.lines[0].gross9Cents + quote.lines[0].gross21Cents).toBe(quote.lines[0].totalCents);
  });
});

describe("toevoegingen, abonnement en korting", () => {
  it("rekent add-ons tegen hun eigen btw-tarief", () => {
    for (const addOn of addOns) {
      const quote = buildQuote({ lines: [{ type: "addon", id: addOn.id, quantity: 2 }] }, catalog);
      const line = quote.lines[0];
      expect(line.totalCents).toBe(addOn.priceCents * 2);
      expect(addOn.vatRate === 9 ? line.gross9Cents : line.gross21Cents).toBe(line.totalCents);
      expect(line.vatCents).toBe(vatFromGross(addOn.priceCents * 2, addOn.vatRate));
    }
  });

  it("telt de eerste abonnementstermijn mee (21% btw) en vereist een pakket", () => {
    const plan = subscriptionPlans[0];
    const bundle = bundles[0];
    const quote = buildQuote({ lines: [bundleLine(bundle.slug), { type: "subscription", plan: plan.id }] }, catalog);
    expect(quote.totalCents).toBe(bundle.priceCents + plan.priceCents + SHIPPING_CENTS);
    expect(quote.subscription).toMatchObject({ planId: plan.id, priceCents: plan.priceCents, interval: plan.interval });
    expect(quote.lines[1].gross21Cents).toBe(plan.priceCents);

    expect(() => buildQuote({ lines: [{ type: "subscription", plan: plan.id }] }, catalog)).toThrowError(
      expect.objectContaining({ code: "SUBSCRIPTION_REQUIRES_BUNDLE" }),
    );
    expect(() =>
      buildQuote({ lines: [bundleLine(bundle.slug), { type: "subscription", plan: plan.id }, { type: "subscription", plan: plan.id }] }, catalog),
    ).toThrowError(expect.objectContaining({ code: "MULTIPLE_SUBSCRIPTIONS" }));
  });

  it("past procentuele korting alleen op goederen toe en houdt btw consistent", () => {
    const bundle = bundles[1];
    const plan = subscriptionPlans[0];
    const lines: CheckoutRequest["lines"] = [bundleLine(bundle.slug), { type: "addon", id: addOns[0].id, quantity: 1 }, { type: "subscription", plan: plan.id }];
    const quote = buildQuote({ lines }, catalog, { code: "TIEN", percentOff: 10 });
    const goods = bundle.priceCents + addOns[0].priceCents;
    expect(quote.discountCents).toBe(Math.round(goods * 0.1));
    expect(quote.discountCode).toBe("TIEN");
    expect(quote.totalCents).toBe(goods - quote.discountCents + plan.priceCents + SHIPPING_CENTS);

    // De btw na korting moet passen bij een bruto-verdeling die optelt tot het totaal.
    const goods9 = quote.lines.reduce((s, l) => s + (l.lineType === "subscription" ? 0 : l.gross9Cents), 0);
    const goods21 = quote.lines.reduce((s, l) => s + (l.lineType === "subscription" ? 0 : l.gross21Cents), 0);
    const split = allocate(quote.discountCents, { "21": goods21, "9": goods9 });
    expect(quote.vat9Cents).toBe(vatFromGross(goods9 - split["9"], 9));
    expect(quote.vat21Cents).toBe(vatFromGross(goods21 - split["21"] + plan.priceCents + SHIPPING_CENTS, 21));
  });

  it("begrenst een vaste korting tot het goederenbedrag", () => {
    const bundle = bundles[0];
    const quote = buildQuote({ lines: [bundleLine(bundle.slug)] }, catalog, { code: "VEEL", amountOffCents: bundle.priceCents * 10 });
    expect(quote.discountCents).toBe(bundle.priceCents);
    expect(quote.totalCents).toBe(SHIPPING_CENTS);
  });

  it("weigert lege of ongeldige bestellingen", () => {
    expect(() => buildQuote({ lines: [] }, catalog)).toThrow(PricingError);
    expect(() => buildQuote({ lines: [{ type: "addon", id: "bestaat-niet", quantity: 1 }] }, catalog)).toThrowError(
      expect.objectContaining({ code: "UNKNOWN_ADDON" }),
    );
    expect(() => buildQuote({ lines: [bundleLine(bundles[0].slug, 0)] }, catalog)).toThrowError(
      expect.objectContaining({ code: "INVALID_QUANTITY" }),
    );
  });
});
