import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { processMolliePayment } from "@/lib/payments/process-payment";
import { createOpenOrder, makeDeps } from "./fakes";

const lines = [{ type: "package" as const, persons: 1 }];

describe("melding nieuwe bestelling aan de eigenaar", () => {
  beforeEach(() => vi.stubEnv("ORDER_NOTIFY_EMAIL", "eigenaar@example.nl"));
  afterEach(() => vi.unstubAllEnvs());

  it("stuurt na betaling één melding naar ORDER_NOTIFY_EMAIL, ook als de webhook vaker komt", async () => {
    const ctx = makeDeps();
    const { order, paymentId } = await createOpenOrder(ctx, lines);
    ctx.gateway.setStatus(paymentId, { status: "paid" });

    await processMolliePayment(paymentId, ctx.deps);
    await processMolliePayment(paymentId, ctx.deps);

    const toOwner = ctx.mailer.mock.calls.filter(([m]) => m.to === "eigenaar@example.nl");
    expect(toOwner).toHaveLength(1);
    expect(toOwner[0][0].subject).toContain(`#${order.orderNumber}`);
    expect(toOwner[0][0].idempotencyKey).toBe(`order-owner-${order.id}`);
    expect(toOwner[0][0].text).toContain(`/admin/orders/${order.id}`);
  });

  it("stuurt niets als de betaling niet gelukt is", async () => {
    const ctx = makeDeps();
    const { paymentId } = await createOpenOrder(ctx, lines);
    ctx.gateway.setStatus(paymentId, { status: "failed" });
    await processMolliePayment(paymentId, ctx.deps);
    expect(ctx.mailer.mock.calls.filter(([m]) => m.to === "eigenaar@example.nl")).toHaveLength(0);
  });
});
