// QA-randgevallen van de bestelroute (qa-tester, 1 december 2026). Legt vast wat nu gebeurt,
// ook waar dat discutabel is; zie docs/qa-tester/rapport.md.
import { describe, expect, it, vi } from "vitest";
import { CheckoutError, createCheckout } from "@/lib/checkout/create-checkout";
import { buildQuote } from "@/lib/pricing/quote";
import { parseCheckoutRequest } from "@/lib/validation/checkout";
import { makeDeps, testCustomer } from "./fakes";
import { testCatalog } from "./fixtures";

vi.mock("@/lib/catalog", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/catalog")>()),
  getCatalog: (await import("./fixtures")).getTestCatalog,
}));

const pkgLine = { type: "package", persons: 2 } as const;
const body = (customer: Record<string, unknown>) => ({ lines: [pkgLine], customer: { ...testCustomer, ...customer } });

describe("postcode en land", () => {
  it("NL: slaat de postcode op als '1051 AB', ook uit '1051ab'", () => {
    const r = parseCheckoutRequest(body({ postalCode: "1051ab", country: "NL" }));
    expect(r.success && r.data.customer.postalCode).toBe("1051 AB");
  });

  it("BE: 4 cijfers geldig, NL-formaat ongeldig", () => {
    expect(parseCheckoutRequest(body({ postalCode: "2000", country: "BE" })).success).toBe(true);
    expect(parseCheckoutRequest(body({ postalCode: "1051 AB", country: "BE" })).success).toBe(false);
    expect(parseCheckoutRequest(body({ postalCode: "2000", country: "NL" })).success).toBe(false);
  });

  it("postcode die met 0 begint is ongeldig", () => {
    expect(parseCheckoutRequest(body({ postalCode: "0123", country: "BE" })).success).toBe(false);
  });

  it("NL: letterreeksen SA, SD en SS bestaan niet, maar worden nu geaccepteerd (bekend randgeval)", () => {
    expect(parseCheckoutRequest(body({ postalCode: "1051 SS", country: "NL" })).success).toBe(true);
  });

  it("onbekend land wordt geweigerd", () => {
    expect(parseCheckoutRequest(body({ country: "DE" })).success).toBe(false);
  });
});

describe("klantvelden", () => {
  it("e-mail wordt klein gemaakt en getrimd; spaties-only naam is ongeldig", () => {
    const r = parseCheckoutRequest(body({ email: "  Jan@Example.NL " }));
    expect(r.success && r.data.customer.email).toBe("jan@example.nl");
    expect(parseCheckoutRequest(body({ firstName: "   " })).success).toBe(false);
  });

  it("serverfouten bij te lange velden zijn Engelstalig (klant ziet dit onder het veld)", () => {
    const r = parseCheckoutRequest(body({ phone: "1".repeat(31) }));
    expect(r.success).toBe(false);
    if (!r.success) expect(r.issues[0].message).toMatch(/[Tt]oo big/);
  });
});

describe("korting", () => {
  it("vast bedrag hoger dan de goederen wordt begrensd op de goederen", () => {
    const q = buildQuote({ lines: [pkgLine] }, testCatalog, { code: "X", amountOffCents: 10_000_000 });
    expect(q.discountCents).toBe(q.subtotalCents);
    expect(q.totalCents).toBe(0);
  });

  it("100% korting geeft totaal 0 en wordt door createCheckout geweigerd (minimum 1 euro)", async () => {
    const ctx = makeDeps();
    const parsed = parseCheckoutRequest({ ...body({}), discountCode: "gratis" });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    await expect(
      createCheckout(parsed.data, {
        store: ctx.store,
        gateway: ctx.gateway,
        catalog: testCatalog,
        siteUrl: "https://shop.example.nl",
        siteName: "Test",
        lookupDiscount: async (code) => ({ code, percentOff: 100 }),
      }),
    ).rejects.toBeInstanceOf(CheckoutError);
    expect(ctx.gateway.createPayment).not.toHaveBeenCalled();
  });

  it("kortingscode wordt hoofdletterongevoelig doorgegeven (BAARSJES10 uit 'baarsjes10')", () => {
    const r = parseCheckoutRequest({ ...body({}), discountCode: " baarsjes10 " });
    expect(r.success && r.data.discountCode).toBe("BAARSJES10");
  });

  it("percentage rondt op hele centen; btw en totaal blijven kloppen", () => {
    const q = buildQuote({ lines: [pkgLine] }, testCatalog, { code: "P", percentOff: 10 });
    expect(q.discountCents).toBe(Math.round(q.subtotalCents / 10));
    expect(q.totalCents).toBe(q.subtotalCents - q.discountCents);
    expect(q.vatCents).toBe(q.vat9Cents + q.vat21Cents);
  });
});

describe("regels", () => {
  it("lege lijst en dubbel pakket worden geweigerd", () => {
    expect(parseCheckoutRequest({ lines: [], customer: testCustomer }).success).toBe(false);
    expect(() => buildQuote({ lines: [pkgLine, pkgLine] }, testCatalog)).toThrow(/maar één noodpakket/);
  });

  it("het abonnement wordt server-side nog steeds geaccepteerd, ook al is het uit de winkelwagen gehaald", () => {
    const q = buildQuote({ lines: [pkgLine, { type: "subscription", plan: "altijd-vers-maand" }] }, testCatalog);
    expect(q.subscription).not.toBeNull();
  });
});
