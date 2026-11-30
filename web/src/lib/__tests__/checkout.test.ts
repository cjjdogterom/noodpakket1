import { describe, expect, it, vi } from "vitest";
import { products, subscriptionPlans } from "@/data/catalog";
import { CheckoutError, createCheckout, type CheckoutDeps } from "@/lib/checkout/create-checkout";
import { packagePriceCents } from "@/lib/package";
import { buildQuote } from "@/lib/pricing/quote";
import { parseCheckoutRequest } from "@/lib/validation/checkout";
import { makeDeps, testCustomer } from "./fakes";
import { testCatalog, testPackage as pkg } from "./fixtures";

// Validatie en route lezen de catalogus via getCatalog(): vervang die door het vaste testpakket.
vi.mock("@/lib/catalog", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/catalog")>()),
  getCatalog: (await import("./fixtures")).getTestCatalog,
}));

function checkoutDeps(siteUrl = "https://shop.example.nl") {
  const ctx = makeDeps();
  const deps: CheckoutDeps = {
    store: ctx.store,
    gateway: ctx.gateway,
    catalog: testCatalog,
    siteUrl,
    siteName: "Testwinkel",
    lookupDiscount: vi.fn(async (code: string) => (code === "WELKOM10" ? { code, percentOff: 10 } : null)),
  };
  return { ...ctx, checkoutDeps: deps };
}

describe("checkout", () => {
  it("berekent de prijs op de server, negeert client-velden en maakt een Mollie-betaling", async () => {
    const ctx = checkoutDeps();
    const extra = products.find((p) => p.priceCents > 0 && p.id !== "tas-noodpakket")!;
    const body = {
      lines: [{ type: "package", persons: 4, extraItems: [{ productId: extra.id, quantity: 1, priceCents: 1 }], priceCents: 1 }],
      customer: testCustomer,
      totalCents: 1,
    };
    const parsed = parseCheckoutRequest(body);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    const res = await createCheckout(parsed.data, ctx.checkoutDeps);
    const expected = buildQuote(parsed.data, testCatalog);
    const order = (await ctx.store.getOrder(res.orderId))!;

    expect(res.checkoutUrl).toMatch(/^https:\/\/www\.mollie\.com\//);
    expect(order.totalCents).toBe(expected.totalCents);
    expect(order.totalCents).toBe(packagePriceCents(pkg, 4) + extra.priceCents);
    expect(order.molliePaymentId).toBeTruthy();
    expect(ctx.gateway.createPayment.mock.calls[0][0]).toMatchObject({
      amountCents: expected.totalCents,
      redirectUrl: `https://shop.example.nl/bedankt?order=${res.orderId}`,
      webhookUrl: "https://shop.example.nl/api/webhooks/mollie",
      metadata: { orderId: res.orderId },
      sequenceType: "oneoff",
    });
  });

  it("maakt voor een abonnement een Mollie-klant en een eerste betaling (sequenceType first)", async () => {
    const ctx = checkoutDeps();
    const res = await createCheckout(
      {
        lines: [
          { type: "package", persons: 2 },
          { type: "subscription", plan: subscriptionPlans[0].id },
        ],
        customer: testCustomer,
      },
      ctx.checkoutDeps,
    );
    expect(ctx.gateway.createCustomer).toHaveBeenCalledTimes(1);
    const order = (await ctx.store.getOrder(res.orderId))!;
    expect(order.subscriptionPlanId).toBe(subscriptionPlans[0].id);
    expect(ctx.gateway.createPayment.mock.calls[0][0]).toMatchObject({ sequenceType: "first", customerId: order.mollieCustomerId });
  });

  it("laat de webhook-URL weg op localhost (Mollie kan die niet bereiken)", async () => {
    const ctx = checkoutDeps("http://localhost:3000");
    await createCheckout({ lines: [{ type: "package", persons: 2 }], customer: testCustomer }, ctx.checkoutDeps);
    expect(ctx.gateway.createPayment.mock.calls[0][0].webhookUrl).toBeUndefined();
  });

  it("past een geldige kortingscode toe en weigert een ongeldige", async () => {
    const ctx = checkoutDeps();
    const lines = [{ type: "package" as const, persons: 2 }];
    const res = await createCheckout({ lines, customer: testCustomer, discountCode: "WELKOM10" }, ctx.checkoutDeps);
    const order = (await ctx.store.getOrder(res.orderId))!;
    expect(order.discountCents).toBe(Math.round(packagePriceCents(pkg, 2) * 0.1));
    await expect(createCheckout({ lines, customer: testCustomer, discountCode: "FOUT" }, ctx.checkoutDeps)).rejects.toBeInstanceOf(CheckoutError);
  });

  it("markeert de order als mislukt als Mollie niet bereikbaar is", async () => {
    const ctx = checkoutDeps();
    ctx.gateway.createPayment.mockRejectedValueOnce(new Error("timeout"));
    await expect(
      createCheckout({ lines: [{ type: "package", persons: 2 }], customer: testCustomer }, ctx.checkoutDeps),
    ).rejects.toMatchObject({ status: 502 });
    expect([...ctx.store.orders.values()][0].paymentStatus).toBe("failed");
  });
});

describe("validatie", () => {
  it("normaliseert postcode en kortingscode, en weigert ongeldige postcodes", () => {
    const ok = parseCheckoutRequest({
      lines: [{ type: "package", persons: 2 }],
      customer: { ...testCustomer, postalCode: "1234ab", email: " Test@Example.NL " },
      discountCode: "welkom10",
    });
    expect(ok.success && ok.data.customer.postalCode).toBe("1234 AB");
    expect(ok.success && ok.data.customer.email).toBe("test@example.nl");
    expect(ok.success && ok.data.discountCode).toBe("WELKOM10");

    const be = parseCheckoutRequest({ lines: [{ type: "package", persons: 2 }], customer: { ...testCustomer, country: "BE", postalCode: "1000" } });
    expect(be.success).toBe(true);

    const bad = parseCheckoutRequest({ lines: [{ type: "package", persons: 2 }], customer: { ...testCustomer, postalCode: "0123 AB" } });
    expect(bad.success).toBe(false);
  });

  it("weigert oude regeltypes (bundle/addon) en ongeldige aantallen personen al bij de validatie", () => {
    const parse = (lines: unknown) => parseCheckoutRequest({ lines, customer: testCustomer });
    expect(parse([{ type: "bundle", slug: "basis", quantity: 1, excludeProductIds: [] }]).success).toBe(false);
    expect(parse([{ type: "addon", id: "extra-persoon", quantity: 1 }]).success).toBe(false);
    for (const persons of [0, pkg.maxPersons + 1, 2.5, "3", null]) {
      expect(parse([{ type: "package", persons }])).toMatchObject({ success: false, issues: [{ path: "lines.0.persons" }] });
    }
    for (const persons of [1, 2, pkg.maxPersons]) expect(parse([{ type: "package", persons }]).success).toBe(true);
  });

  it("geeft bij een ongeldige bestelling een PricingError vóór er een order of betaling wordt aangemaakt", async () => {
    const ctx = checkoutDeps();
    const sub = { type: "subscription" as const, plan: subscriptionPlans[0].id };
    await expect(createCheckout({ lines: [sub], customer: testCustomer }, ctx.checkoutDeps)).rejects.toMatchObject({ code: "PACKAGE_REQUIRED" });
    await expect(
      createCheckout({ lines: [{ type: "package", persons: 1 }, { type: "package", persons: 2 }], customer: testCustomer, discountCode: "WELKOM10" }, ctx.checkoutDeps),
    ).rejects.toMatchObject({ code: "MULTIPLE_PACKAGES" });
    expect(ctx.checkoutDeps.lookupDiscount).not.toHaveBeenCalled();
    expect(ctx.store.orders.size).toBe(0);
    expect(ctx.gateway.createPayment).not.toHaveBeenCalled();
  });
});
