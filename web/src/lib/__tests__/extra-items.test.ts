// Extra's (upsells) bij het ene noodpakket: CheckoutRequest-regel { type: "package", persons, extraItems }.
// Vast testpakket (fixtures.ts); producten en prijzen uit src/data/catalog.ts: geen hardcoded prijzen.
import { describe, expect, it, vi } from "vitest";
import { products } from "@/data/catalog";
import { buildCatalog, dangerousGoods, handlingNotes, nonAddableProductIds, PACKAGE_REF_ID } from "@/lib/catalog";
import { createCheckout, type CheckoutDeps } from "@/lib/checkout/create-checkout";
import { vatFromGross } from "@/lib/money";
import { packageItems, packagePriceCents } from "@/lib/package";
import { processMolliePayment } from "@/lib/payments/process-payment";
import { buildQuote, MAX_EXTRA_ITEM_LINES, MAX_EXTRA_ITEM_QUANTITY, SHIPPING_CENTS } from "@/lib/pricing/quote";
import type { ExtraItem } from "@/lib/types";
import { parseCheckoutRequest } from "@/lib/validation/checkout";
import { createOpenOrder, makeDeps, testCustomer } from "./fakes";
import { testCatalog, testPackage as pkg } from "./fixtures";

// Validatie en route lezen de catalogus via getCatalog(): vervang die door het vaste testpakket.
vi.mock("@/lib/catalog", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/catalog")>()),
  getCatalog: (await import("./fixtures")).getTestCatalog,
}));

const catalog = testCatalog;
const productById = new Map(products.map((p) => [p.id, p]));
const product = (id: string) => productById.get(id)!;

const inPackage = (id: string) => pkg.items.some((i) => i.productId === id);
const addable = products.filter((p) => !nonAddableProductIds.has(p.id) && p.priceCents > 0);

// Kies producten dynamisch uit de catalogus.
const extra9 = addable.find((p) => p.vatRate === 9 && !inPackage(p.id))!;
const extra21 = addable.find((p) => p.vatRate === 21 && !inPackage(p.id) && !(p.id in dangerousGoods) && !handlingNotes[p.id])!;
/** Een product dat al in het pakket zit en per persoon meeschaalt (bijv. water). */
const perPersonItem = pkg.items.find((i) => i.perPerson > 0 && addable.some((p) => p.id === i.productId))!;
const dangerousExtra = addable.find((p) => p.id in dangerousGoods && !inPackage(p.id))!;

const line = (persons: number, extraItems: ExtraItem[] = []) => ({ type: "package", persons, extraItems }) as const;
/** Aantal van een product in het pakket bij `persons` personen (0 als het er niet in zit). */
const contentQty = (persons: number, id: string) => packageItems(pkg, persons).find((i) => i.productId === id)?.quantity ?? 0;

describe("catalogus-aannames voor deze tests", () => {
  it("heeft geschikte producten om mee te testen", () => {
    expect(extra9).toBeDefined();
    expect(extra21).toBeDefined();
    expect(perPersonItem).toBeDefined();
    expect(dangerousExtra).toBeDefined();
    expect(inPackage("tas-noodpakket")).toBe(true);
  });
});

describe("extra's: prijs en btw", () => {
  it("telt losse prijs × aantal op bij de pakketprijs, elk extra als eigen regel", () => {
    const quote = buildQuote({ lines: [line(2, [{ productId: extra9.id, quantity: 2 }, { productId: extra21.id, quantity: 1 }])] }, catalog);
    const [packageQuoteLine, ...extraLines] = quote.lines;
    const price = packagePriceCents(pkg, 2);
    expect(packageQuoteLine).toMatchObject({ lineType: "bundle", refId: PACKAGE_REF_ID, name: `${pkg.name} (2 personen)`, unitPriceCents: price });

    const extrasTotal = extra9.priceCents * 2 + extra21.priceCents;
    expect(extraLines.map((l) => l.refId).sort()).toEqual([extra9.id, extra21.id].sort());
    for (const l of extraLines) {
      expect(l.lineType).toBe("product");
      expect(l.name).toBe(`${product(l.refId).name} (extra bij ${pkg.name})`);
      expect(l.unitPriceCents).toBe(product(l.refId).priceCents);
      expect(l.totalCents).toBe(product(l.refId).priceCents * l.quantity);
    }
    expect(quote.subtotalCents).toBe(price + extrasTotal);
    expect(quote.totalCents).toBe(price + extrasTotal + SHIPPING_CENTS);
  });

  it("rekent extra's tegen het eigen btw-tarief; de pakketregel blijft ongewijzigd", () => {
    const plain = buildQuote({ lines: [line(2)] }, catalog).lines[0];
    const quote = buildQuote({ lines: [line(2, [{ productId: extra9.id, quantity: 2 }, { productId: extra21.id, quantity: 1 }])] }, catalog);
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

  it("rekent een extra van een product dat al in het pakket zit bovenop de pakketinhoud", () => {
    const id = perPersonItem.productId;
    const quote = buildQuote({ lines: [line(3, [{ productId: id, quantity: 4 }])] }, catalog);
    expect(quote.lines[0].unitPriceCents).toBe(packagePriceCents(pkg, 3));
    expect(quote.lines[0].components).toContainEqual({ productId: id, quantity: contentQty(3, id) });
    expect(quote.lines[1]).toMatchObject({ lineType: "product", refId: id, quantity: 4, totalCents: product(id).priceCents * 4 });
    expect(quote.totalCents).toBe(packagePriceCents(pkg, 3) + product(id).priceCents * 4 + SHIPPING_CENTS);
  });

  it("de upsells van het pakket zijn allemaal als extra te bestellen", () => {
    for (const u of pkg.upsells) {
      expect(productById.has(u.productId)).toBe(true);
      const quote = buildQuote({ lines: [line(1, [{ productId: u.productId, quantity: 1 }])] }, catalog);
      expect(quote.lines[1]).toMatchObject({ refId: u.productId, totalCents: product(u.productId).priceCents });
    }
  });
});

describe("extra's: samenvoegen en weigeren", () => {
  it("voegt dubbele productIds samen, bij de validatie én in de prijsberekening", () => {
    const parsed = parseCheckoutRequest({
      lines: [line(2, [{ productId: extra21.id, quantity: 2 }, { productId: extra21.id, quantity: 3 }])],
      customer: testCustomer,
    });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    const l = parsed.data.lines[0];
    expect(l.type === "package" && l.extraItems).toEqual([{ productId: extra21.id, quantity: 5 }]);

    // Ook zonder validatie (direct buildQuote) wordt samengevoegd.
    const dup = buildQuote({ lines: [line(2, [{ productId: extra21.id, quantity: 2 }, { productId: extra21.id, quantity: 3 }])] }, catalog);
    const single = buildQuote({ lines: [line(2, [{ productId: extra21.id, quantity: 5 }])] }, catalog);
    expect(dup.lines).toEqual(single.lines);
    expect(dup.lines.filter((x) => x.lineType === "product")).toHaveLength(1);
  });

  it("weigert de opbergtas als extra (validatie én prijsberekening)", () => {
    expect(nonAddableProductIds.has("tas-noodpakket")).toBe(true);
    for (const id of nonAddableProductIds) {
      const res = parseCheckoutRequest({ lines: [line(2, [{ productId: id, quantity: 1 }])], customer: testCustomer });
      expect(res).toMatchObject({ success: false, issues: [{ path: "lines.0.extraItems.0.productId", message: "Dit product kun je niet los toevoegen." }] });
      expect(() => buildQuote({ lines: [line(2, [{ productId: id, quantity: 1 }])] }, catalog)).toThrowError(
        expect.objectContaining({ code: "PRODUCT_NOT_ADDABLE" }),
      );
    }
  });

  it("weigert elk product met prijs 0 als extra", () => {
    const free = { ...extra21, id: "gratis-test", priceCents: 0 };
    const custom = buildCatalog({ products: [...products, free], pkg, plans: [] });
    expect(() => buildQuote({ lines: [line(1, [{ productId: free.id, quantity: 1 }])] }, custom)).toThrowError(
      expect.objectContaining({ code: "PRODUCT_NOT_ADDABLE" }),
    );
  });

  it("weigert meer dan het maximum per product, ook als dat pas na samenvoegen blijkt", () => {
    const half = Math.ceil((MAX_EXTRA_ITEM_QUANTITY + 1) / 2);
    const res = parseCheckoutRequest({
      lines: [line(2, [{ productId: extra21.id, quantity: half }, { productId: extra21.id, quantity: half }])],
      customer: testCustomer,
    });
    expect(res.success).toBe(false);
    expect(!res.success && res.issues[0].path).toBe("lines.0.extraItems.0.quantity");
    expect(() => buildQuote({ lines: [line(2, [{ productId: extra21.id, quantity: MAX_EXTRA_ITEM_QUANTITY + 1 }])] }, catalog)).toThrowError(
      expect.objectContaining({ code: "INVALID_QUANTITY" }),
    );
  });

  it("valideert aantallen (1–50), aantal regels (max 30) en bestaande producten", () => {
    const parse = (extraItems: unknown) => parseCheckoutRequest({ lines: [{ type: "package", persons: 2, extraItems }], customer: testCustomer });
    expect(MAX_EXTRA_ITEM_QUANTITY).toBe(50);
    expect(MAX_EXTRA_ITEM_LINES).toBe(30);
    expect(parse([{ productId: extra21.id, quantity: MAX_EXTRA_ITEM_QUANTITY }]).success).toBe(true);
    expect(parse([{ productId: extra21.id, quantity: 0 }]).success).toBe(false);
    expect(parse([{ productId: extra21.id, quantity: 1.5 }]).success).toBe(false);
    expect(parse([{ productId: extra21.id, quantity: MAX_EXTRA_ITEM_QUANTITY + 1 }]).success).toBe(false);
    expect(parse([{ productId: "bestaat-niet", quantity: 1 }])).toMatchObject({ success: false, issues: [{ path: "lines.0.extraItems.0.productId" }] });
    expect(parse(Array.from({ length: MAX_EXTRA_ITEM_LINES + 1 }, () => ({ productId: extra21.id, quantity: 1 }))).success).toBe(false);
    expect(() => buildQuote({ lines: [line(2, [{ productId: "bestaat-niet", quantity: 1 }])] }, catalog)).toThrowError(
      expect.objectContaining({ code: "UNKNOWN_PRODUCT" }),
    );
    // extraItems is optioneel; zonder veld wordt het een lege lijst.
    const without = parseCheckoutRequest({ lines: [{ type: "package", persons: 2 }], customer: testCustomer });
    expect(without.success && without.data.lines[0].type === "package" && without.data.lines[0].extraItems).toEqual([]);
  });

  it("weigert een bestelling met alleen extra's (zonder pakket)", () => {
    const extras = [{ productId: extra21.id, quantity: 1 }];
    // Een losse extra-regel bestaat niet in het contract.
    expect(parseCheckoutRequest({ lines: [{ type: "product", productId: extra21.id, quantity: 1 }], customer: testCustomer }).success).toBe(false);
    // Een pakketregel zonder (geldig) aantal personen, als "alleen extra's"-truc.
    expect(parseCheckoutRequest({ lines: [{ type: "package", extraItems: extras }], customer: testCustomer })).toMatchObject({
      success: false,
      issues: [{ path: "lines.0.persons" }],
    });
    expect(parseCheckoutRequest({ lines: [{ type: "package", persons: 0, extraItems: extras }], customer: testCustomer }).success).toBe(false);
    expect(() => buildQuote({ lines: [line(0, extras)] }, catalog)).toThrowError(expect.objectContaining({ code: "INVALID_PERSONS" }));
  });
});

describe("orderregels, voorraad (FEFO) en fulfilment bij 3 personen", () => {
  const persons = 3;
  const extras = [
    { productId: perPersonItem.productId, quantity: 2 },
    { productId: dangerousExtra.id, quantity: 1 },
    { productId: extra9.id, quantity: 2 },
  ];
  /** Verwachte afboeking: packageItems(pkg, 3) plus de extra's, opgeteld per product. */
  function expectedComponents() {
    const totals: Record<string, number> = {};
    for (const c of [...packageItems(pkg, persons), ...extras]) totals[c.productId] = (totals[c.productId] ?? 0) + c.quantity;
    return totals;
  }

  it("zet het pakket en elke extra als eigen orderregel in de order", async () => {
    const ctx = makeDeps();
    const deps: CheckoutDeps = {
      store: ctx.store,
      gateway: ctx.gateway,
      catalog,
      siteUrl: "https://shop.example.nl",
      siteName: "Testwinkel",
      lookupDiscount: vi.fn(async () => null),
    };
    const parsed = parseCheckoutRequest({ lines: [line(persons, extras)], customer: testCustomer });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    const res = await createCheckout(parsed.data, deps);
    const order = (await ctx.store.getOrder(res.orderId))!;

    expect(order.items).toHaveLength(1 + extras.length);
    expect(order.items[0]).toMatchObject({
      lineType: "bundle",
      refId: PACKAGE_REF_ID,
      name: `${pkg.name} (3 personen)`,
      quantity: 1,
      unitPriceCents: packagePriceCents(pkg, persons),
      totalCents: packagePriceCents(pkg, persons),
      excludedProductIds: [],
      components: packageItems(pkg, persons),
    });
    const extraRows = order.items.slice(1);
    expect(extraRows.every((i) => i.lineType === "product")).toBe(true);
    expect(extraRows.map((i) => [i.refId, i.quantity]).sort()).toEqual(extras.map((e) => [e.productId, e.quantity]).sort());
    for (const e of extraRows) {
      expect(e.components).toEqual([{ productId: e.refId, quantity: e.quantity }]);
      expect(e.totalCents).toBe(product(e.refId).priceCents * e.quantity);
    }
    const expectedTotal = packagePriceCents(pkg, persons) + extras.reduce((s, e) => s + product(e.productId).priceCents * e.quantity, 0) + SHIPPING_CENTS;
    expect(order.totalCents).toBe(expectedTotal);
    expect(ctx.gateway.createPayment.mock.calls[0][0].amountCents).toBe(expectedTotal);
  });

  it("boekt pakketinhoud + extra's af (FEFO-invoer) en stuurt dezelfde aantallen naar fulfilment", async () => {
    const ctx = makeDeps();
    const { order, paymentId } = await createOpenOrder(ctx, [line(persons, extras)]);
    ctx.gateway.setStatus(paymentId, { status: "paid" });
    await processMolliePayment(paymentId, ctx.deps);

    const expected = expectedComponents();
    // Product dat al in het pakket zit: inhoud bij 3 personen + 2 extra.
    expect(expected[perPersonItem.productId]).toBe(perPersonItem.perHousehold + perPersonItem.perPerson * persons + 2);
    expect(ctx.store.deductedComponents.get(order.id)).toEqual(expected);

    const shipment = ctx.fulfilment.createShipment.mock.calls[0][0];
    expect(Object.fromEntries(shipment.items.map((i) => [i.productId, i.quantity]))).toEqual(expected);
    expect(shipment.items.find((i) => i.productId === dangerousExtra.id)?.isDangerousGoods).toBe(true);
    expect(shipment.containsDangerousGoods).toBe(true);
    expect(shipment.notes).toEqual([]);
  });

  it("geeft de verzendnotitie van het gasstel mee als het als extra besteld wordt, zonder gevaarlijke-goederenvlag", async () => {
    const ctx = makeDeps();
    const { paymentId } = await createOpenOrder(ctx, [line(2, [{ productId: "kooktoestel-cartouche", quantity: 1 }])]);
    ctx.gateway.setStatus(paymentId, { status: "paid" });
    await processMolliePayment(paymentId, ctx.deps);
    const shipment = ctx.fulfilment.createShipment.mock.calls[0][0];
    expect(shipment.items.find((i) => i.productId === "kooktoestel-cartouche")?.isDangerousGoods).toBe(false);
    expect(shipment.notes).toContain(`kooktoestel-cartouche: ${handlingNotes["kooktoestel-cartouche"]}`);
  });
});

describe("catalogus-koppelingen backend", () => {
  it("verwijst alleen naar bestaande producten", () => {
    for (const i of pkg.items) expect(productById.has(i.productId)).toBe(true);
    for (const id of Object.keys(dangerousGoods)) expect(productById.has(id)).toBe(true);
    for (const id of Object.keys(handlingNotes)) expect(productById.has(id)).toBe(true);
    for (const id of nonAddableProductIds) expect(productById.has(id)).toBe(true);
  });

  it("markeert de juiste producten als gevaarlijke goederen", () => {
    expect(Object.keys(dangerousGoods).sort()).toEqual([
      "co-melder",
      "gascassettes-3",
      "kaarsen-aansteker",
      "noodradio-slinger",
      "powerbank-10000",
      "powerbank-solar-20000",
    ]);
    for (const id of ["led-lantaarn", "brandblusdeken", "jerrycan-10l", "fleece-deken", "batterijen-set", "slaapzak", "waterketel", "thermosfles", "kooktoestel-cartouche"]) {
      expect(productById.has(id)).toBe(true);
      expect(id in dangerousGoods).toBe(false);
    }
    expect(handlingNotes["kooktoestel-cartouche"]).toMatch(/gascassettes-3/);
  });
});
