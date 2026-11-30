import { beforeEach, describe, expect, it } from "vitest";
import { subscriptionPlans } from "@/data/catalog";
import { addInterval, toIsoDate } from "@/lib/dates";
import { packageItems } from "@/lib/package";
import { MAX_FAILED_SUBSCRIPTION_PAYMENTS, processMolliePayment } from "@/lib/payments/process-payment";
import { createOpenOrder, makeDeps } from "./fakes";
import { testPackage as pkg } from "./fixtures";

const plan = subscriptionPlans[0];
const persons = 3;
const packageWithExtra = [{ type: "package" as const, persons, extraItems: [{ productId: "co-melder", quantity: 1 }] }];

describe("Mollie-webhook", () => {
  let ctx: ReturnType<typeof makeDeps>;
  beforeEach(() => {
    ctx = makeDeps();
  });

  it("haalt de status altijd zelf op bij Mollie en markeert de order als betaald", async () => {
    const { order, paymentId } = await createOpenOrder(ctx, packageWithExtra);
    ctx.gateway.setStatus(paymentId, { status: "paid", paidAt: "2026-12-01T09:59:00Z" });

    const result = await processMolliePayment(paymentId, ctx.deps);

    expect(ctx.gateway.getPayment).toHaveBeenCalledWith(paymentId);
    expect(result).toMatchObject({ kind: "order", status: "paid", transitioned: true, retry: false });
    const stored = await ctx.store.getOrder(order.id);
    expect(stored?.paymentStatus).toBe("paid");
    expect(stored?.paidAt).toBe("2026-12-01T09:59:00Z");
    expect(stored?.fulfilmentStatus).toBe("sent");
    expect(ctx.store.stockDeductions).toBe(1);
    expect(ctx.invoicing.createInvoice).toHaveBeenCalledTimes(1);
    expect(ctx.fulfilment.createShipment).toHaveBeenCalledTimes(1);
    expect(ctx.mailer).toHaveBeenCalledTimes(1);
    expect(ctx.mailer.mock.calls[0][0]).toMatchObject({ to: "test@example.nl", idempotencyKey: `order-confirmation-${order.id}` });
  });

  it("is idempotent: dezelfde webhook vaker verwerken doet de vervolgstappen maar één keer", async () => {
    const { order, paymentId } = await createOpenOrder(ctx, packageWithExtra);
    ctx.gateway.setStatus(paymentId, { status: "paid" });

    const first = await processMolliePayment(paymentId, ctx.deps);
    const second = await processMolliePayment(paymentId, ctx.deps);
    const third = await processMolliePayment(paymentId, ctx.deps);

    expect(first).toMatchObject({ transitioned: true });
    expect(second).toMatchObject({ kind: "order", status: "paid", transitioned: false, retry: false });
    expect(third).toMatchObject({ transitioned: false });
    expect(ctx.store.stockDeductions).toBe(1);
    // Eén afboeking van pakketinhoud (3 personen) + de extra CO-melder, niet drie.
    const expected: Record<string, number> = {};
    for (const c of [...packageItems(pkg, persons), { productId: "co-melder", quantity: 1 }]) expected[c.productId] = (expected[c.productId] ?? 0) + c.quantity;
    expect(ctx.store.deductedComponents.get(order.id)).toEqual(expected);
    expect(ctx.invoicing.createInvoice).toHaveBeenCalledTimes(1);
    expect(ctx.fulfilment.createShipment).toHaveBeenCalledTimes(1);
    expect(ctx.mailer).toHaveBeenCalledTimes(1);
  });

  it("is idempotent bij gelijktijdige webhooks", async () => {
    const { paymentId } = await createOpenOrder(ctx, packageWithExtra);
    ctx.gateway.setStatus(paymentId, { status: "paid" });

    await Promise.all([1, 2, 3, 4, 5].map(() => processMolliePayment(paymentId, ctx.deps)));

    expect(ctx.store.stockDeductions).toBe(1);
    expect(ctx.fulfilment.createShipment).toHaveBeenCalledTimes(1);
    expect(ctx.invoicing.createInvoice).toHaveBeenCalledTimes(1);
    expect(ctx.mailer).toHaveBeenCalledTimes(1);
  });

  it("laat een open betaling met rust en zet mislukt/verlopen/geannuleerd alleen vanuit open", async () => {
    const { order, paymentId } = await createOpenOrder(ctx, packageWithExtra);
    expect(await processMolliePayment(paymentId, ctx.deps)).toMatchObject({ status: "open", transitioned: false });

    ctx.gateway.setStatus(paymentId, { status: "expired" });
    expect(await processMolliePayment(paymentId, ctx.deps)).toMatchObject({ status: "expired", transitioned: true });
    expect((await ctx.store.getOrder(order.id))?.paymentStatus).toBe("expired");
    expect(ctx.fulfilment.createShipment).not.toHaveBeenCalled();
  });

  it("zet een betaalde order nooit terug", async () => {
    const { order, paymentId } = await createOpenOrder(ctx, packageWithExtra);
    ctx.gateway.setStatus(paymentId, { status: "paid" });
    await processMolliePayment(paymentId, ctx.deps);

    ctx.gateway.setStatus(paymentId, { status: "canceled" });
    const result = await processMolliePayment(paymentId, ctx.deps);
    expect(result).toMatchObject({ status: "paid", transitioned: false });
    expect((await ctx.store.getOrder(order.id))?.paymentStatus).toBe("paid");
  });

  it("verwerkt terugbetalingen die Mollie via de webhook meldt", async () => {
    const { order, paymentId } = await createOpenOrder(ctx, packageWithExtra);
    ctx.gateway.setStatus(paymentId, { status: "paid", amountRefundedCents: 1000 });
    await processMolliePayment(paymentId, ctx.deps);
    expect((await ctx.store.getOrder(order.id))?.refundedCents).toBe(1000);
  });

  it("negeert ongeldige id's, onbekende orders en betalingen die niet (meer) bij de order horen", async () => {
    expect(await processMolliePayment("geen-mollie-id", ctx.deps)).toMatchObject({ kind: "ignored" });
    expect(ctx.gateway.getPayment).not.toHaveBeenCalled();

    const { order } = await createOpenOrder(ctx, packageWithExtra);
    const stray = await ctx.gateway.createPayment({
      amountCents: order.totalCents,
      description: "oude poging",
      redirectUrl: "https://shop.example.nl",
      metadata: { orderId: order.id },
      idempotencyKey: "x",
    });
    ctx.gateway.setStatus(stray.id, { status: "paid" });
    expect(await processMolliePayment(stray.id, ctx.deps)).toMatchObject({ kind: "ignored" });
    expect((await ctx.store.getOrder(order.id))?.paymentStatus).toBe("open");
  });

  it("markeert niet als betaald als het bedrag afwijkt", async () => {
    const { order, paymentId } = await createOpenOrder(ctx, packageWithExtra);
    ctx.gateway.setStatus(paymentId, { status: "paid", amountCents: order.totalCents - 1 });
    expect(await processMolliePayment(paymentId, ctx.deps)).toMatchObject({ kind: "ignored" });
    expect((await ctx.store.getOrder(order.id))?.paymentStatus).toBe("open");
  });

  it("vraagt Mollie om een retry als een stap faalt en doet bij de retry alleen die stap opnieuw", async () => {
    const { order, paymentId } = await createOpenOrder(ctx, packageWithExtra);
    ctx.fulfilment.createShipment.mockRejectedValueOnce(new Error("fulfilment-API onbereikbaar"));
    ctx.gateway.setStatus(paymentId, { status: "paid" });

    const first = await processMolliePayment(paymentId, ctx.deps);
    expect(first).toMatchObject({ kind: "order", retry: true });
    expect(ctx.store.stepStatus(order.id, "fulfilment")).toMatchObject({ status: "failed", lastError: "fulfilment-API onbereikbaar" });

    const retry = await processMolliePayment(paymentId, ctx.deps);
    expect(retry).toMatchObject({ retry: false });
    expect(ctx.fulfilment.createShipment).toHaveBeenCalledTimes(2);
    expect(ctx.invoicing.createInvoice).toHaveBeenCalledTimes(1);
    expect(ctx.mailer).toHaveBeenCalledTimes(1);
    expect(ctx.store.stepStatus(order.id, "fulfilment")).toMatchObject({ status: "done", attempts: 2 });
  });

  it("geeft gevaarlijke goederen door aan de fulfilment-adapter", async () => {
    const { paymentId } = await createOpenOrder(ctx, packageWithExtra);
    ctx.gateway.setStatus(paymentId, { status: "paid" });
    await processMolliePayment(paymentId, ctx.deps);
    const shipment = ctx.fulfilment.createShipment.mock.calls[0][0];
    const expected = await ctx.store.getDangerousGoods([...packageItems(pkg, persons).map((i) => i.productId), "co-melder"]);
    expect(shipment.containsDangerousGoods).toBe(Object.keys(expected).length > 0);
    for (const item of shipment.items) expect(item.isDangerousGoods).toBe(item.productId in expected);
  });
});

describe("abonnement Altijd vers", () => {
  let ctx: ReturnType<typeof makeDeps>;
  const lines = [...packageWithExtra, { type: "subscription" as const, plan: plan.id }];
  beforeEach(() => {
    ctx = makeDeps();
  });

  it("start na de eerste betaling (sequenceType first) precies één Mollie-subscription", async () => {
    const { order, paymentId } = await createOpenOrder(ctx, lines);
    expect(ctx.gateway.createPayment.mock.calls[0][0]).toMatchObject({ sequenceType: "first", customerId: order.mollieCustomerId });
    const paidAt = "2026-12-01T09:00:00Z";
    ctx.gateway.setStatus(paymentId, { status: "paid", paidAt, mandateId: "mdt_test1", customerId: order.mollieCustomerId! });

    await processMolliePayment(paymentId, ctx.deps);
    await processMolliePayment(paymentId, ctx.deps);

    expect(ctx.gateway.createSubscription).toHaveBeenCalledTimes(1);
    expect(ctx.gateway.createSubscription.mock.calls[0][0]).toMatchObject({
      customerId: order.mollieCustomerId,
      mandateId: "mdt_test1",
      amountCents: plan.priceCents,
      interval: plan.interval,
      startDate: toIsoDate(addInterval(new Date(paidAt), plan.interval)),
      webhookUrl: "https://shop.example.nl/api/webhooks/mollie",
    });
    const sub = await ctx.store.getSubscriptionByOriginOrder(order.id);
    expect(sub).toMatchObject({ status: "active", mollieSubscriptionId: expect.stringMatching(/^sub_test/) });
  });

  it("stuurt bij een mislukte incasso één herinnering en pauzeert na herhaald falen", async () => {
    const { order, paymentId } = await createOpenOrder(ctx, lines);
    ctx.gateway.setStatus(paymentId, { status: "paid", mandateId: "mdt_1", customerId: order.mollieCustomerId! });
    await processMolliePayment(paymentId, ctx.deps);
    const sub = (await ctx.store.getSubscriptionByOriginOrder(order.id))!;
    ctx.mailer.mockClear();

    const recurring = (id: string, status: "failed" | "paid") =>
      ctx.gateway.payments.set(id, {
        id,
        status,
        amountCents: plan.priceCents,
        amountRefundedCents: 0,
        metadata: null,
        sequenceType: "recurring",
        subscriptionId: sub.mollieSubscriptionId!,
        customerId: order.mollieCustomerId!,
      });

    recurring("tr_rec1", "failed");
    await processMolliePayment("tr_rec1", ctx.deps);
    await processMolliePayment("tr_rec1", ctx.deps); // dubbele webhook
    expect(ctx.mailer).toHaveBeenCalledTimes(1);
    expect(await ctx.store.getSubscriptionByOriginOrder(order.id)).toMatchObject({ status: "past_due", failedPaymentCount: 1 });

    recurring("tr_rec2", "paid");
    await processMolliePayment("tr_rec2", ctx.deps);
    expect(await ctx.store.getSubscriptionByOriginOrder(order.id)).toMatchObject({ status: "active", failedPaymentCount: 0 });

    for (let i = 0; i < MAX_FAILED_SUBSCRIPTION_PAYMENTS; i++) {
      recurring(`tr_fail${i}`, "failed");
      await processMolliePayment(`tr_fail${i}`, ctx.deps);
    }
    expect(await ctx.store.getSubscriptionByOriginOrder(order.id)).toMatchObject({ status: "paused" });
    expect(ctx.gateway.cancelSubscription).toHaveBeenCalledWith(order.mollieCustomerId, sub.mollieSubscriptionId);
    // Een terugkerende betaling maakt nooit een nieuwe order of zending aan.
    expect(ctx.fulfilment.createShipment).toHaveBeenCalledTimes(1);
  });
});
