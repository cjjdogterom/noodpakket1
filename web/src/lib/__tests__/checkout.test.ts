import { describe, expect, it, vi } from "vitest";
import { bundles, products, subscriptionPlans } from "@/data/catalog";
import { getCatalog } from "@/lib/catalog";
import { CheckoutError, createCheckout, type CheckoutDeps } from "@/lib/checkout/create-checkout";
import { buildQuote } from "@/lib/pricing/quote";
import { parseCheckoutRequest } from "@/lib/validation/checkout";
import { makeDeps, testCustomer } from "./fakes";

function checkoutDeps(siteUrl = "https://shop.example.nl") {
  const ctx = makeDeps();
  const deps: CheckoutDeps = {
    store: ctx.store,
    gateway: ctx.gateway,
    catalog: getCatalog(),
    siteUrl,
    siteName: "Testwinkel",
    lookupDiscount: vi.fn(async (code: string) => (code === "WELKOM10" ? { code, percentOff: 10 } : null)),
  };
  return { ...ctx, checkoutDeps: deps };
}

describe("checkout", () => {
  it("berekent de prijs op de server, negeert client-velden en maakt een Mollie-betaling", async () => {
    const ctx = checkoutDeps();
    const bundle = bundles[0];
    const excluded = bundle.items.find((i) => products.find((p) => p.id === i.productId)!.optionalInConfigurator)!.productId;
    const body = {
      lines: [{ type: "bundle", slug: bundle.slug, quantity: 1, excludeProductIds: [excluded], priceCents: 1 }],
      customer: testCustomer,
      totalCents: 1,
    };
    const parsed = parseCheckoutRequest(body);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    const res = await createCheckout(parsed.data, ctx.checkoutDeps);
    const expected = buildQuote(parsed.data, getCatalog());
    const order = (await ctx.store.getOrder(res.orderId))!;

    expect(res.checkoutUrl).toMatch(/^https:\/\/www\.mollie\.com\//);
    expect(order.totalCents).toBe(expected.totalCents);
    expect(order.totalCents).toBeGreaterThan(1);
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
          { type: "bundle", slug: bundles[0].slug, quantity: 1, excludeProductIds: [] },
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
    await createCheckout({ lines: [{ type: "bundle", slug: bundles[0].slug, quantity: 1, excludeProductIds: [] }], customer: testCustomer }, ctx.checkoutDeps);
    expect(ctx.gateway.createPayment.mock.calls[0][0].webhookUrl).toBeUndefined();
  });

  it("past een geldige kortingscode toe en weigert een ongeldige", async () => {
    const ctx = checkoutDeps();
    const lines = [{ type: "bundle" as const, slug: bundles[0].slug, quantity: 1, excludeProductIds: [] }];
    const res = await createCheckout({ lines, customer: testCustomer, discountCode: "WELKOM10" }, ctx.checkoutDeps);
    const order = (await ctx.store.getOrder(res.orderId))!;
    expect(order.discountCents).toBe(Math.round(bundles[0].priceCents * 0.1));
    await expect(createCheckout({ lines, customer: testCustomer, discountCode: "FOUT" }, ctx.checkoutDeps)).rejects.toBeInstanceOf(CheckoutError);
  });

  it("markeert de order als mislukt als Mollie niet bereikbaar is", async () => {
    const ctx = checkoutDeps();
    ctx.gateway.createPayment.mockRejectedValueOnce(new Error("timeout"));
    await expect(
      createCheckout({ lines: [{ type: "bundle", slug: bundles[0].slug, quantity: 1, excludeProductIds: [] }], customer: testCustomer }, ctx.checkoutDeps),
    ).rejects.toMatchObject({ status: 502 });
    expect([...ctx.store.orders.values()][0].paymentStatus).toBe("failed");
  });
});

describe("validatie", () => {
  it("normaliseert postcode en kortingscode, en weigert ongeldige postcodes", () => {
    const ok = parseCheckoutRequest({
      lines: [{ type: "addon", id: "x", quantity: 1 }],
      customer: { ...testCustomer, postalCode: "1234ab", email: " Test@Example.NL " },
      discountCode: "welkom10",
    });
    expect(ok.success && ok.data.customer.postalCode).toBe("1234 AB");
    expect(ok.success && ok.data.customer.email).toBe("test@example.nl");
    expect(ok.success && ok.data.discountCode).toBe("WELKOM10");

    const be = parseCheckoutRequest({ lines: [{ type: "addon", id: "x", quantity: 1 }], customer: { ...testCustomer, country: "BE", postalCode: "1000" } });
    expect(be.success).toBe(true);

    const bad = parseCheckoutRequest({ lines: [{ type: "addon", id: "x", quantity: 1 }], customer: { ...testCustomer, postalCode: "0123 AB" } });
    expect(bad.success).toBe(false);
  });

  it("weigert onbekende pakketten en te grote aantallen al bij de validatie", () => {
    expect(parseCheckoutRequest({ lines: [{ type: "bundle", slug: "nep", quantity: 1, excludeProductIds: [] }], customer: testCustomer }).success).toBe(false);
    expect(parseCheckoutRequest({ lines: [{ type: "addon", id: "x", quantity: 999 }], customer: testCustomer }).success).toBe(false);
  });
});
