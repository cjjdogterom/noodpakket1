import { describe, expect, it } from "vitest";
import { products, subscriptionPlans } from "@/data/catalog";
import { PACKAGE_REF_ID } from "@/lib/catalog";
import { allocate, centsToMollieValue, mollieValueToCents, vatFromGross } from "@/lib/money";
import { packageItems, packagePriceCents } from "@/lib/package";
import { buildQuote, configurePackage, packageLineName, PricingError, SHIPPING_CENTS } from "@/lib/pricing/quote";
import type { CheckoutRequest } from "@/lib/types";
import { testCatalog, testPackage as pkg } from "./fixtures";

// Vast testpakket (fixtures.ts), producten en prijzen uit catalog.ts: geen hardcoded prijzen,
// en onafhankelijk van wat de eigenaar in package.json zet.
const catalog = testCatalog;
const productById = new Map(products.map((p) => [p.id, p]));

const packageLine = (persons: number) => ({ type: "package", persons }) as const;

function rateWeights(persons: number) {
  const w = { 9: 0, 21: 0 };
  for (const i of packageItems(pkg, persons)) {
    const p = productById.get(i.productId)!;
    w[p.vatRate] += p.priceCents * i.quantity;
  }
  return w;
}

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

describe("pakketprijs per aantal personen", () => {
  it.each([1, 2, 10])("%i persoon/personen: basisprijs + (personen − 1) × prijs per extra persoon", (persons) => {
    const expected = pkg.basePriceCents + pkg.perPersonPriceCents * (persons - 1);
    expect(packagePriceCents(pkg, persons)).toBe(expected);

    const quote = buildQuote({ lines: [packageLine(persons)] }, catalog);
    expect(quote.lines).toHaveLength(1);
    expect(quote.lines[0]).toMatchObject({
      lineType: "bundle",
      refId: PACKAGE_REF_ID,
      quantity: 1,
      unitPriceCents: expected,
      totalCents: expected,
    });
    expect(quote.persons).toBe(persons);
    expect(quote.subtotalCents).toBe(expected);
    expect(quote.totalCents).toBe(expected + SHIPPING_CENTS);
  });

  it("noemt de orderregel naar pakket en aantal personen", () => {
    expect(buildQuote({ lines: [packageLine(3)] }, catalog).lines[0].name).toBe(`${pkg.name} (3 personen)`);
    expect(buildQuote({ lines: [packageLine(1)] }, catalog).lines[0].name).toBe(`${pkg.name} (1 persoon)`);
    expect(packageLineName(pkg, 10)).toBe(`${pkg.name} (10 personen)`);
  });

  it.each([0, pkg.maxPersons + 1, -1, 2.5, Number.NaN])("weigert %s personen (INVALID_PERSONS, niet stil begrenzen)", (persons) => {
    expect(() => buildQuote({ lines: [packageLine(persons)] }, catalog)).toThrowError(
      expect.objectContaining({ name: "PricingError", code: "INVALID_PERSONS" }),
    );
  });

  it("gebruikt pkg.maxPersons als bovengrens (nu 10)", () => {
    expect(pkg.minPersons).toBe(1);
    expect(pkg.maxPersons).toBe(10);
    expect(() => buildQuote({ lines: [packageLine(pkg.maxPersons)] }, catalog)).not.toThrow();
  });

  it("levert de inhoud uit packageItems als voorraadcomponenten", () => {
    for (const persons of [1, 3, 10]) {
      const quote = buildQuote({ lines: [packageLine(persons)] }, catalog);
      expect(quote.lines[0].components).toEqual(packageItems(pkg, persons));
    }
  });
});

describe("btw-splitsing van het pakket", () => {
  it.each([1, 2, 3, 10])("verdeelt de pakketprijs bij %i personen naar rato van de losse prijzen over 9% en 21%", (persons) => {
    const quote = buildQuote({ lines: [packageLine(persons)] }, catalog);
    const line = quote.lines[0];
    const price = packagePriceCents(pkg, persons);
    const w = rateWeights(persons);

    // Exact volgens de grootste-rest-verdeling, en hooguit 1 cent van de exacte verhouding.
    const split = allocate(price, { "21": w[21], "9": w[9] });
    expect(line.gross9Cents).toBe(split["9"]);
    expect(line.gross21Cents).toBe(split["21"]);
    expect(Math.abs(line.gross9Cents - (price * w[9]) / (w[9] + w[21]))).toBeLessThanOrEqual(1);
    expect(line.gross9Cents + line.gross21Cents).toBe(price);

    // Het pakket bevat zowel voedsel/water (9%) als overige artikelen (21%).
    expect(line.gross9Cents).toBeGreaterThan(0);
    expect(line.gross21Cents).toBeGreaterThan(0);

    expect(line.vatCents).toBe(vatFromGross(line.gross9Cents, 9) + vatFromGross(line.gross21Cents, 21));
    expect(quote.vat9Cents).toBe(vatFromGross(line.gross9Cents, 9));
    expect(quote.vat21Cents).toBe(vatFromGross(line.gross21Cents + SHIPPING_CENTS, 21));
    expect(quote.vatCents).toBe(quote.vat9Cents + quote.vat21Cents);
  });

  it("het 9%-aandeel groeit mee met het aantal personen (water en eten zijn per persoon)", () => {
    const share = (persons: number) => {
      const w = rateWeights(persons);
      return w[9] / (w[9] + w[21]);
    };
    expect(share(10)).toBeGreaterThan(share(1));
    const c = configurePackage(pkg, 4, catalog);
    expect(c.weights).toEqual(rateWeights(4));
  });
});

describe("samenstelling van de bestelling", () => {
  it("staat maximaal één pakketregel toe", () => {
    expect(() => buildQuote({ lines: [packageLine(2), packageLine(3)] }, catalog)).toThrowError(
      expect.objectContaining({ code: "MULTIPLE_PACKAGES" }),
    );
  });

  it("weigert een bestelling zonder pakket (alleen abonnement)", () => {
    expect(() => buildQuote({ lines: [{ type: "subscription", plan: subscriptionPlans[0].id }] }, catalog)).toThrowError(
      expect.objectContaining({ code: "PACKAGE_REQUIRED" }),
    );
  });

  it("weigert lege bestellingen en oude regeltypes (bundle/addon) zonder validatie", () => {
    expect(() => buildQuote({ lines: [] }, catalog)).toThrow(PricingError);
    const legacy = [{ type: "bundle", slug: "basis", quantity: 1 }] as unknown as CheckoutRequest["lines"];
    expect(() => buildQuote({ lines: legacy }, catalog)).toThrowError(expect.objectContaining({ code: "UNKNOWN_LINE_TYPE" }));
  });
});

describe("abonnement en korting", () => {
  it("telt de eerste abonnementstermijn mee (21% btw), maximaal één abonnement", () => {
    const plan = subscriptionPlans[0];
    const price = packagePriceCents(pkg, 2);
    const quote = buildQuote({ lines: [packageLine(2), { type: "subscription", plan: plan.id }] }, catalog);
    expect(quote.totalCents).toBe(price + plan.priceCents + SHIPPING_CENTS);
    expect(quote.subscription).toMatchObject({ planId: plan.id, priceCents: plan.priceCents, interval: plan.interval });
    expect(quote.lines[1]).toMatchObject({ lineType: "subscription", gross21Cents: plan.priceCents, gross9Cents: 0 });

    expect(() =>
      buildQuote({ lines: [packageLine(2), { type: "subscription", plan: plan.id }, { type: "subscription", plan: plan.id }] }, catalog),
    ).toThrowError(expect.objectContaining({ code: "MULTIPLE_SUBSCRIPTIONS" }));
  });

  it("past procentuele korting alleen op goederen (pakket + extra's) toe en houdt btw consistent", () => {
    const plan = subscriptionPlans[0];
    const extra = products.find((p) => p.priceCents > 0 && p.vatRate === 21 && p.id !== "tas-noodpakket")!;
    const lines: CheckoutRequest["lines"] = [
      { type: "package", persons: 3, extraItems: [{ productId: extra.id, quantity: 1 }] },
      { type: "subscription", plan: plan.id },
    ];
    const quote = buildQuote({ lines }, catalog, { code: "TIEN", percentOff: 10 });
    const goods = packagePriceCents(pkg, 3) + extra.priceCents;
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
    const price = packagePriceCents(pkg, 1);
    const quote = buildQuote({ lines: [packageLine(1)] }, catalog, { code: "VEEL", amountOffCents: price * 10 });
    expect(quote.discountCents).toBe(price);
    expect(quote.totalCents).toBe(SHIPPING_CENTS);
  });
});
