// Rooktests op het ECHTE pakket (src/data/package.json). De eigenaar past dat via de admin aan,
// dus hier alleen structurele controles; de rekenlogica wordt getest met het vaste testpakket
// (fixtures.ts). Deze file mockt bewust niets: getCatalog() is de echte catalogus.
import { describe, expect, it } from "vitest";
import { pkg, products } from "@/data/catalog";
import { getCatalog, PACKAGE_REF_ID } from "@/lib/catalog";
import { packagePriceCents } from "@/lib/package";
import { buildQuote, isAddableProduct, SHIPPING_CENTS } from "@/lib/pricing/quote";
import { parseCheckoutRequest } from "@/lib/validation/checkout";
import { testCustomer } from "./fakes";

const productById = new Map(products.map((p) => [p.id, p]));

describe("rooktest: echte package.json", () => {
  it("is een geldig pakket (bestaande producten, geen dubbele, aantallen ≥ 1, personengrenzen)", () => {
    expect(Number.isInteger(pkg.minPersons) && pkg.minPersons >= 1).toBe(true);
    expect(Number.isInteger(pkg.maxPersons) && pkg.maxPersons >= pkg.minPersons).toBe(true);
    expect(Number.isInteger(pkg.defaultPersons)).toBe(true);
    expect(pkg.defaultPersons).toBeGreaterThanOrEqual(pkg.minPersons);
    expect(pkg.defaultPersons).toBeLessThanOrEqual(pkg.maxPersons);
    expect(pkg.basePriceCents).toBeGreaterThan(0);
    expect(pkg.perPersonPriceCents).toBeGreaterThanOrEqual(0);

    expect(pkg.items.length).toBeGreaterThan(0);
    const itemIds = pkg.items.map((i) => i.productId);
    expect(new Set(itemIds).size).toBe(itemIds.length);
    for (const i of pkg.items) {
      expect(productById.has(i.productId), `onbekend product ${i.productId}`).toBe(true);
      expect(Number.isInteger(i.perPerson) && i.perPerson >= 0).toBe(true);
      expect(Number.isInteger(i.perHousehold) && i.perHousehold >= 0).toBe(true);
      // Ook bij het minimum aantal personen zit er minstens 1 stuk in.
      expect(i.perHousehold + i.perPerson * pkg.minPersons, i.productId).toBeGreaterThanOrEqual(1);
    }

    const upsellIds = pkg.upsells.map((u) => u.productId);
    expect(new Set(upsellIds).size).toBe(upsellIds.length);
    for (const id of upsellIds) {
      const p = productById.get(id);
      expect(p, `onbekend upsell-product ${id}`).toBeDefined();
      expect(isAddableProduct(p!), `upsell ${id} is niet los te bestellen`).toBe(true);
    }
  });

  it("levert bij persons = defaultPersons een geldige prijs op", () => {
    const persons = pkg.defaultPersons;
    const parsed = parseCheckoutRequest({ lines: [{ type: "package", persons }], customer: testCustomer });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    const quote = buildQuote(parsed.data, getCatalog());
    const price = packagePriceCents(pkg, persons);
    expect(price).toBeGreaterThan(0);
    expect(quote.lines[0]).toMatchObject({ lineType: "bundle", refId: PACKAGE_REF_ID, unitPriceCents: price, totalCents: price });
    expect(quote.lines[0].gross9Cents + quote.lines[0].gross21Cents).toBe(price);
    expect(quote.totalCents).toBe(price + SHIPPING_CENTS);
    expect(quote.vatCents).toBe(quote.vat9Cents + quote.vat21Cents);
  });
});
