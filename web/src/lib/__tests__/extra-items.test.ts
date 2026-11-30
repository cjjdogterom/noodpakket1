// "Zelf bouwen": extra losse producten bovenop een pakket (CheckoutRequest bundle-regel `extraItems`).
// Alle bedragen worden uit src/data/catalog.ts afgeleid: geen hardcoded prijzen.
import { describe, expect, it, vi } from "vitest";
import { addOns, bundles, products } from "@/data/catalog";
import { addOnComponents, dangerousGoods, getCatalog, handlingNotes, nonAddableProductIds } from "@/lib/catalog";
import { createCheckout, type CheckoutDeps } from "@/lib/checkout/create-checkout";
import { vatFromGross } from "@/lib/money";
import { processMolliePayment } from "@/lib/payments/process-payment";
import {
  buildQuote,
  configureBundle,
  EXCLUSION_CREDIT_FACTOR,
  MAX_EXTRA_ITEM_LINES,
  MAX_EXTRA_ITEM_QUANTITY,
  MIN_BUNDLE_PRICE_FACTOR,
  SHIPPING_CENTS,
} from "@/lib/pricing/quote";
import type { Bundle, ExtraItem } from "@/lib/types";
import { parseCheckoutRequest } from "@/lib/validation/checkout";
import { createOpenOrder, makeDeps, testCustomer } from "./fakes";

const catalog = getCatalog();
const productById = new Map(products.map((p) => [p.id, p]));
const product = (id: string) => productById.get(id)!;

const basis = bundles[0];
const top = bundles[bundles.length - 1];
const inBundle = (b: Bundle, id: string) => b.items.some((i) => i.productId === id);
const addable = products.filter((p) => !nonAddableProductIds.has(p.id) && p.priceCents > 0);

// Kies producten dynamisch uit de catalogus.
const extra9 = addable.find((p) => p.vatRate === 9 && !inBundle(basis, p.id))!;
const extra21 = addable.find((p) => p.vatRate === 21 && !inBundle(basis, p.id))!;
const alreadyInBasis = basis.items.find((i) => addable.some((p) => p.id === i.productId && p.optionalInConfigurator))!;
const dangerousExtra = addable.find((p) => p.id in dangerousGoods && !inBundle(basis, p.id));

const bundleLine = (b: Bundle, extraItems: ExtraItem[], excludeProductIds: string[] = [], quantity = 1) =>
  ({ type: "bundle", slug: b.slug, quantity, excludeProductIds, extraItems }) as const;

function optionalItems(b: Bundle) {
  return b.items.filter((i) => product(i.productId).optionalInConfigurator);
}

describe("catalogus-aannames voor deze tests", () => {
  it("heeft geschikte producten om mee te testen", () => {
    expect(extra9).toBeDefined();
    expect(extra21).toBeDefined();
    expect(alreadyInBasis).toBeDefined();
  });
});

describe("extra items: prijs", () => {
  it("telt losse prijs × aantal op bij de pakketprijs en noemt de regel 'op maat'", () => {
    const quote = buildQuote(
      { lines: [bundleLine(basis, [{ productId: extra9.id, quantity: 2 }, { productId: extra21.id, quantity: 1 }])] },
      catalog,
    );
    const [bundleQuoteLine, ...extraLines] = quote.lines;
    expect(bundleQuoteLine).toMatchObject({ lineType: "bundle", refId: basis.slug, name: `${basis.name} (op maat)` });
    expect(bundleQuoteLine.unitPriceCents).toBe(basis.priceCents);

    const extrasTotal = extra9.priceCents * 2 + extra21.priceCents;
    expect(extraLines.map((l) => l.refId).sort()).toEqual([extra9.id, extra21.id].sort());
    for (const l of extraLines) {
      expect(l.lineType).toBe("product");
      expect(l.unitPriceCents).toBe(product(l.refId).priceCents);
      expect(l.totalCents).toBe(product(l.refId).priceCents * l.quantity);
    }
    expect(quote.subtotalCents).toBe(basis.priceCents + extrasTotal);
    expect(quote.totalCents).toBe(basis.priceCents + extrasTotal + SHIPPING_CENTS);

    const configured = configureBundle(basis, [], catalog, [{ productId: extra9.id, quantity: 2 }, { productId: extra21.id, quantity: 1 }]);
    expect(configured.totalUnitPriceCents).toBe(basis.priceCents + extrasTotal);
    expect(configured.customized).toBe(true);
  });

  it("noemt een pakket zonder weglaten of extra's gewoon bij de niveaunaam", () => {
    const quote = buildQuote({ lines: [bundleLine(basis, [])] }, catalog);
    expect(quote.lines).toHaveLength(1);
    expect(quote.lines[0].name).toBe(basis.name);
  });

  it("vermenigvuldigt extra's met het aantal pakketten op de regel", () => {
    const quote = buildQuote({ lines: [bundleLine(basis, [{ productId: extra21.id, quantity: 3 }], [], 2)] }, catalog);
    const extraLine = quote.lines.find((l) => l.lineType === "product")!;
    expect(extraLine.quantity).toBe(6);
    expect(extraLine.totalCents).toBe(extra21.priceCents * 6);
    expect(extraLine.components).toEqual([{ productId: extra21.id, quantity: 6 }]);
    expect(quote.totalCents).toBe(basis.priceCents * 2 + extra21.priceCents * 6 + SHIPPING_CENTS);
  });

  it("rekent extra's van een product dat al in het pakket zit bovenop de pakketinhoud", () => {
    const quote = buildQuote({ lines: [bundleLine(basis, [{ productId: alreadyInBasis.productId, quantity: 4 }])] }, catalog);
    const p = product(alreadyInBasis.productId);
    expect(quote.lines[0].unitPriceCents).toBe(basis.priceCents);
    expect(quote.lines[0].components).toContainEqual({ productId: p.id, quantity: alreadyInBasis.quantity });
    expect(quote.lines[1]).toMatchObject({ lineType: "product", refId: p.id, quantity: 4, totalCents: p.priceCents * 4 });
    expect(quote.totalCents).toBe(basis.priceCents + p.priceCents * 4 + SHIPPING_CENTS);
  });

  it("past de 40%-ondergrens alleen op het pakketdeel toe; extra's komen er volledig bovenop", () => {
    for (const b of bundles) {
      const allOptional = optionalItems(b);
      const minimum = Math.ceil(b.priceCents * MIN_BUNDLE_PRICE_FACTOR);
      const deduction = Math.round(allOptional.reduce((s, i) => s + product(i.productId).priceCents * i.quantity, 0) * EXCLUSION_CREDIT_FACTOR);
      const expectedBundlePart = Math.max(b.priceCents - deduction, minimum);
      // Een extra dat niet is weggelaten: het eerste toevoegbare product dat niet optioneel in dit pakket zit.
      const extra = addable.find((p) => !allOptional.some((i) => i.productId === p.id))!;
      const quote = buildQuote(
        { lines: [bundleLine(b, [{ productId: extra.id, quantity: 3 }], allOptional.map((i) => i.productId))] },
        catalog,
      );
      expect(quote.lines[0].unitPriceCents).toBe(expectedBundlePart);
      expect(quote.lines[0].unitPriceCents).toBeGreaterThanOrEqual(minimum);
      expect(quote.totalCents).toBe(expectedBundlePart + extra.priceCents * 3 + SHIPPING_CENTS);
    }
  });
});

describe("extra items: btw", () => {
  it("rekent extra's tegen het eigen btw-tarief van het product, het pakket zoals altijd", () => {
    const plain = buildQuote({ lines: [bundleLine(basis, [])] }, catalog).lines[0];
    const quote = buildQuote(
      { lines: [bundleLine(basis, [{ productId: extra9.id, quantity: 2 }, { productId: extra21.id, quantity: 1 }])] },
      catalog,
    );
    // Pakketregel: ongewijzigde splitsing.
    expect(quote.lines[0].gross9Cents).toBe(plain.gross9Cents);
    expect(quote.lines[0].gross21Cents).toBe(plain.gross21Cents);

    const line9 = quote.lines.find((l) => l.refId === extra9.id)!;
    const line21 = quote.lines.find((l) => l.refId === extra21.id)!;
    expect(line9).toMatchObject({ gross9Cents: extra9.priceCents * 2, gross21Cents: 0, vatCents: vatFromGross(extra9.priceCents * 2, 9) });
    expect(line21).toMatchObject({ gross9Cents: 0, gross21Cents: extra21.priceCents, vatCents: vatFromGross(extra21.priceCents, 21) });

    expect(quote.vat9Cents).toBe(vatFromGross(plain.gross9Cents + extra9.priceCents * 2, 9));
    expect(quote.vat21Cents).toBe(vatFromGross(plain.gross21Cents + extra21.priceCents + SHIPPING_CENTS, 21));
    for (const l of quote.lines) expect(l.gross9Cents + l.gross21Cents).toBe(l.totalCents);
  });
});

describe("extra items: samenvoegen en weigeren", () => {
  it("voegt dubbele productIds samen bij de validatie en in de prijsberekening", () => {
    const parsed = parseCheckoutRequest({
      lines: [bundleLine(basis, [{ productId: extra21.id, quantity: 2 }, { productId: extra21.id, quantity: 3 }])],
      customer: testCustomer,
    });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    const line = parsed.data.lines[0];
    expect(line.type === "bundle" && line.extraItems).toEqual([{ productId: extra21.id, quantity: 5 }]);

    // Ook zonder validatie (direct buildQuote) wordt samengevoegd.
    const dup = buildQuote({ lines: [bundleLine(basis, [{ productId: extra21.id, quantity: 2 }, { productId: extra21.id, quantity: 3 }])] }, catalog);
    const single = buildQuote({ lines: [bundleLine(basis, [{ productId: extra21.id, quantity: 5 }])] }, catalog);
    expect(dup.lines).toEqual(single.lines);
    expect(dup.lines.filter((l) => l.lineType === "product")).toHaveLength(1);
  });

  it("weigert meer dan het maximum per product, ook als dat pas na samenvoegen blijkt", () => {
    const half = Math.ceil((MAX_EXTRA_ITEM_QUANTITY + 1) / 2);
    const res = parseCheckoutRequest({
      lines: [bundleLine(basis, [{ productId: extra21.id, quantity: half }, { productId: extra21.id, quantity: half }])],
      customer: testCustomer,
    });
    expect(res.success).toBe(false);
    expect(!res.success && res.issues[0].path).toBe("lines.0.extraItems.0.quantity");
    expect(() => buildQuote({ lines: [bundleLine(basis, [{ productId: extra21.id, quantity: MAX_EXTRA_ITEM_QUANTITY + 1 }])] }, catalog)).toThrowError(
      expect.objectContaining({ code: "INVALID_QUANTITY" }),
    );
  });

  it("valideert aantallen, aantal regels en bestaande producten", () => {
    const parse = (extraItems: unknown) => parseCheckoutRequest({ lines: [{ type: "bundle", slug: basis.slug, quantity: 1, excludeProductIds: [], extraItems }], customer: testCustomer });
    expect(parse([{ productId: extra21.id, quantity: MAX_EXTRA_ITEM_QUANTITY }]).success).toBe(true);
    expect(parse([{ productId: extra21.id, quantity: 0 }]).success).toBe(false);
    expect(parse([{ productId: extra21.id, quantity: 1.5 }]).success).toBe(false);
    expect(parse([{ productId: extra21.id, quantity: MAX_EXTRA_ITEM_QUANTITY + 1 }]).success).toBe(false);
    expect(parse([{ productId: "bestaat-niet", quantity: 1 }])).toMatchObject({ success: false, issues: [{ path: "lines.0.extraItems.0.productId" }] });
    expect(parse(Array.from({ length: MAX_EXTRA_ITEM_LINES + 1 }, () => ({ productId: extra21.id, quantity: 1 }))).success).toBe(false);
    // extraItems is optioneel; zonder veld wordt het een lege lijst.
    const without = parseCheckoutRequest({ lines: [{ type: "bundle", slug: basis.slug, quantity: 1, excludeProductIds: [] }], customer: testCustomer });
    expect(without.success && without.data.lines[0].type === "bundle" && without.data.lines[0].extraItems).toEqual([]);
  });

  it("weigert de opbergtas als extra (validatie én prijsberekening)", () => {
    for (const id of nonAddableProductIds) {
      const res = parseCheckoutRequest({ lines: [bundleLine(basis, [{ productId: id, quantity: 1 }])], customer: testCustomer });
      expect(res).toMatchObject({ success: false, issues: [{ path: "lines.0.extraItems.0.productId" }] });
      expect(() => buildQuote({ lines: [bundleLine(basis, [{ productId: id, quantity: 1 }])] }, catalog)).toThrowError(
        expect.objectContaining({ code: "PRODUCT_NOT_ADDABLE" }),
      );
    }
    expect(nonAddableProductIds.has("tas-noodpakket")).toBe(true);
  });

  it("weigert een product dat tegelijk is uitgevinkt en als extra is toegevoegd (400 via PricingError)", () => {
    const id = optionalItems(basis)[0].productId;
    expect(() => buildQuote({ lines: [bundleLine(basis, [{ productId: id, quantity: 1 }], [id])] }, catalog)).toThrowError(
      expect.objectContaining({ code: "PRODUCT_EXCLUDED_AND_EXTRA" }),
    );
  });

  it("weigert onbekende producten in de prijsberekening", () => {
    expect(() => buildQuote({ lines: [bundleLine(basis, [{ productId: "bestaat-niet", quantity: 1 }])] }, catalog)).toThrowError(
      expect.objectContaining({ code: "UNKNOWN_PRODUCT" }),
    );
  });

  it("accepteert alleen de nieuwe niveau-slugs", () => {
    for (const b of bundles) {
      expect(parseCheckoutRequest({ lines: [bundleLine(b, [])], customer: testCustomer }).success).toBe(true);
    }
    for (const old of ["basis-72", "gezin-72", "zonder-stroom-gas", "thuisblijf-7-dagen"]) {
      expect(parseCheckoutRequest({ lines: [{ type: "bundle", slug: old, quantity: 1, excludeProductIds: [] }], customer: testCustomer }).success).toBe(false);
    }
  });
});

describe("extra items: orderregels, voorraad en fulfilment", () => {
  function checkoutDeps() {
    const ctx = makeDeps();
    const deps: CheckoutDeps = {
      store: ctx.store,
      gateway: ctx.gateway,
      catalog,
      siteUrl: "https://shop.example.nl",
      siteName: "Testwinkel",
      lookupDiscount: vi.fn(async () => null),
    };
    return { ...ctx, checkoutDeps: deps };
  }

  it("zet extra's als eigen orderregels in de order, met voorraadcomponent", async () => {
    const ctx = checkoutDeps();
    const parsed = parseCheckoutRequest({
      lines: [bundleLine(top, [{ productId: extra9.id, quantity: 2 }, { productId: alreadyInBasis.productId, quantity: 1 }])],
      customer: testCustomer,
    });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    const res = await createCheckout(parsed.data, ctx.checkoutDeps);
    const order = (await ctx.store.getOrder(res.orderId))!;

    expect(order.items[0]).toMatchObject({ lineType: "bundle", refId: top.slug, name: `${top.name} (op maat)` });
    const extras = order.items.filter((i) => i.lineType === "product");
    expect(extras.map((i) => [i.refId, i.quantity])).toEqual(
      expect.arrayContaining([
        [extra9.id, 2],
        [alreadyInBasis.productId, 1],
      ]),
    );
    for (const e of extras) expect(e.components).toEqual([{ productId: e.refId, quantity: e.quantity }]);
    expect(order.totalCents).toBe(buildQuote(parsed.data, catalog).totalCents);
    expect(ctx.gateway.createPayment.mock.calls[0][0].amountCents).toBe(order.totalCents);
  });

  it("boekt extra's af (FEFO-invoer) en stuurt ze met de gevaarlijke-goederenvlag naar fulfilment", async () => {
    const ctx = makeDeps();
    const dg = dangerousExtra ?? extra21;
    const extras = [
      { productId: alreadyInBasis.productId, quantity: 2 },
      { productId: dg.id, quantity: 1 },
    ];
    const { order, paymentId } = await createOpenOrder(ctx, [bundleLine(basis, extras)]);
    ctx.gateway.setStatus(paymentId, { status: "paid" });
    await processMolliePayment(paymentId, ctx.deps);

    // Voorraad: pakketinhoud + extra's opgeteld per product.
    const deducted = ctx.store.deductedComponents.get(order.id)!;
    expect(deducted[alreadyInBasis.productId]).toBe(alreadyInBasis.quantity + 2);
    expect(deducted[dg.id]).toBe((basis.items.find((i) => i.productId === dg.id)?.quantity ?? 0) + 1);

    // Fulfilment: zelfde aggregatie, met vlag voor gevaarlijke goederen.
    const shipment = ctx.fulfilment.createShipment.mock.calls[0][0];
    expect(shipment.items.find((i) => i.productId === alreadyInBasis.productId)?.quantity).toBe(alreadyInBasis.quantity + 2);
    const dgItem = shipment.items.find((i) => i.productId === dg.id)!;
    expect(dgItem.isDangerousGoods).toBe(dg.id in dangerousGoods);
    if (dangerousExtra) expect(shipment.containsDangerousGoods).toBe(true);
    expect(shipment.notes).toEqual([]);
  });
});

describe("catalogus-koppelingen backend", () => {
  it("add-on extra-persoon verbruikt water, noodrantsoenen en een nooddeken", () => {
    expect(addOns.some((a) => a.id === "extra-persoon")).toBe(true);
    expect(addOnComponents["extra-persoon"]).toEqual([
      { productId: "water-pakje-500", quantity: 6 },
      { productId: "noodrantsoen-3600", quantity: 2 },
      { productId: "nooddeken", quantity: 1 },
    ]);
    const quote = buildQuote({ lines: [{ type: "addon", id: "extra-persoon", quantity: 2 }] }, catalog);
    expect(quote.lines[0].components).toEqual(addOnComponents["extra-persoon"].map((c) => ({ ...c, quantity: c.quantity * 2 })));
  });

  it("verwijst alleen naar bestaande producten en add-ons", () => {
    for (const [addOnId, comps] of Object.entries(addOnComponents)) {
      expect(addOns.some((a) => a.id === addOnId)).toBe(true);
      for (const c of comps) expect(productById.has(c.productId)).toBe(true);
    }
    for (const id of Object.keys(dangerousGoods)) expect(productById.has(id)).toBe(true);
    for (const id of nonAddableProductIds) expect(productById.has(id)).toBe(true);
  });

  it("markeert de juiste producten als gevaarlijke goederen", () => {
    expect(Object.keys(dangerousGoods).sort()).toEqual([
      "co-melder",
      "kaarsen-aansteker",
      "noodradio-slinger",
      "powerbank-10000",
      "powerbank-solar-20000",
      "powerstation-300",
    ]);
    const safe = [
      "led-lantaarn",
      "brandblusdeken",
      "jerrycan-10l",
      "fleece-deken",
      "batterijen-set",
      "zonnepaneel-60w",
      "slaapzak",
      "waterketel",
      "thermosfles",
      "kooktoestel-cartouche",
    ];
    for (const id of safe) {
      expect(productById.has(id)).toBe(true);
      expect(id in dangerousGoods).toBe(false);
    }
    expect(handlingNotes["kooktoestel-cartouche"]).toMatch(/gascassettes niet meesturen/i);
    for (const id of Object.keys(handlingNotes)) expect(productById.has(id)).toBe(true);
  });

  it("geeft de verzendnotitie van het gasstel mee aan fulfilment, zonder gevaarlijke-goederenvlag", async () => {
    const ctx = makeDeps();
    const withStove = bundles.find((b) => inBundle(b, "kooktoestel-cartouche"))!;
    const { paymentId } = await createOpenOrder(ctx, [bundleLine(withStove, [])]);
    ctx.gateway.setStatus(paymentId, { status: "paid" });
    await processMolliePayment(paymentId, ctx.deps);
    const shipment = ctx.fulfilment.createShipment.mock.calls[0][0];
    expect(shipment.items.find((i) => i.productId === "kooktoestel-cartouche")?.isDangerousGoods).toBe(false);
    expect(shipment.notes).toContain(`kooktoestel-cartouche: ${handlingNotes["kooktoestel-cartouche"]}`);
  });
});
