import { describe, expect, it } from "vitest";
import { cleanRemovedItems, packageItems, packagePriceCents, removalCreditCents } from "@/lib/package";
import { buildQuote, PricingError } from "@/lib/pricing/quote";
import type { PackageDef } from "@/lib/types";
import { makeTestCatalog, testPackage } from "./fixtures";

// Testpakket met kortingen bij weglaten op een paar onderdelen.
const pkg: PackageDef = {
  ...testPackage,
  items: testPackage.items.map((i) =>
    i.productId === "led-lantaarn"
      ? { ...i, removeCreditCents: 900 }
      : i.productId === "batterijen-set"
        ? { ...i, removeCreditCents: 550 }
        : i,
  ),
};
const catalog = makeTestCatalog(pkg);
const line = (removedItems?: string[]) => ({ type: "package" as const, persons: 1, ...(removedItems ? { removedItems } : {}) });

describe("onderdelen weglaten ('heb ik al')", () => {
  it("verlaagt de prijs met de ingestelde korting en haalt het onderdeel uit de inhoud", () => {
    const quote = buildQuote({ lines: [line(["led-lantaarn", "batterijen-set"])] }, catalog);
    const bundle = quote.lines[0];
    expect(bundle.totalCents).toBe(packagePriceCents(pkg, 1) - 1450);
    expect(quote.totalCents).toBe(bundle.totalCents);
    expect(bundle.components.map((c) => c.productId)).not.toContain("led-lantaarn");
    expect(bundle.components.map((c) => c.productId)).not.toContain("batterijen-set");
    expect(bundle.excludedProductIds).toEqual(["led-lantaarn", "batterijen-set"]);
    expect(bundle.name).toContain("zonder");
    // btw-splitsing blijft sluitend
    expect(bundle.gross9Cents + bundle.gross21Cents).toBe(bundle.totalCents);
  });

  it("zonder weglaten verandert er niets", () => {
    const quote = buildQuote({ lines: [line()] }, catalog);
    expect(quote.lines[0].totalCents).toBe(packagePriceCents(pkg, 1));
    expect(quote.lines[0].excludedProductIds).toEqual([]);
  });

  it("weigert onderdelen zonder korting of buiten het pakket", () => {
    expect(() => buildQuote({ lines: [line(["jerrycan-10l"])] }, catalog)).toThrow(PricingError);
    expect(() => buildQuote({ lines: [line(["slaapzak"])] }, catalog)).toThrow(PricingError);
  });

  it("dubbele ids tellen één keer", () => {
    const quote = buildQuote({ lines: [line(["led-lantaarn", "led-lantaarn"])] }, catalog);
    expect(quote.lines[0].totalCents).toBe(packagePriceCents(pkg, 1) - 900);
  });

  it("cleanRemovedItems houdt alleen weglaatbare onderdelen over, in pakketvolgorde", () => {
    expect(cleanRemovedItems(pkg, ["batterijen-set", "onzin", "jerrycan-10l", "led-lantaarn", 5])).toEqual([
      "led-lantaarn",
      "batterijen-set",
    ]);
    expect(cleanRemovedItems(pkg, "geen lijst")).toEqual([]);
  });

  it("removalCreditCents en packageItems werken samen", () => {
    expect(removalCreditCents(pkg, ["led-lantaarn"])).toBe(900);
    expect(packageItems(pkg, 1, ["led-lantaarn"]).some((i) => i.productId === "led-lantaarn")).toBe(false);
  });

  it("er blijft altijd minstens één onderdeel over", () => {
    const allRemovable: PackageDef = {
      ...pkg,
      items: [
        { productId: "led-lantaarn", perPerson: 0, perHousehold: 1, removeCreditCents: 100 },
        { productId: "batterijen-set", perPerson: 0, perHousehold: 1, removeCreditCents: 100 },
      ],
    };
    expect(() =>
      buildQuote({ lines: [line(["led-lantaarn", "batterijen-set"])] }, makeTestCatalog(allRemovable)),
    ).toThrow(PricingError);
    expect(cleanRemovedItems(allRemovable, ["led-lantaarn", "batterijen-set"])).toHaveLength(1);
  });
});
