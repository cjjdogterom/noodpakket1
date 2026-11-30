// Verwerkt een Mollie-webhook. Uitgangspunten:
//  - De webhook-payload bevat alleen een id; de status halen we ALTIJD zelf op bij Mollie.
//  - Idempotent: dezelfde webhook 1× of 10× verwerken geeft hetzelfde resultaat.
//  - Een betaalde order wordt nooit teruggezet naar een andere status.
import { subscriptionPaymentFailedEmail } from "@/emails/customer";
import type { OrderPaymentStatus } from "@/lib/orders/store";
import type { GatewayPayment, GatewayPaymentStatus } from "./gateway";
import { runPostPaymentSteps, type PaymentDeps, type PostPaymentResult } from "./post-payment";

/** Na zoveel mislukte incasso's op rij wordt het abonnement gepauzeerd. */
export const MAX_FAILED_SUBSCRIPTION_PAYMENTS = 2;

export type ProcessResult =
  | { kind: "ignored"; reason: string }
  | { kind: "order"; orderId: string; status: OrderPaymentStatus; transitioned: boolean; postPayment?: PostPaymentResult; retry: boolean }
  | { kind: "subscription_payment"; subscriptionId: string; status: GatewayPaymentStatus; retry: boolean };

export function mapPaymentStatus(status: GatewayPaymentStatus): OrderPaymentStatus {
  switch (status) {
    case "paid":
    case "authorized":
      return "paid";
    case "failed":
      return "failed";
    case "expired":
      return "expired";
    case "canceled":
      return "canceled";
    case "open":
    case "pending":
    default:
      return "open";
  }
}

export async function processMolliePayment(paymentId: string, deps: PaymentDeps): Promise<ProcessResult> {
  if (!/^tr_[A-Za-z0-9]+$/.test(paymentId)) return { kind: "ignored", reason: "ongeldig betaal-id" };

  const payment = await deps.gateway.getPayment(paymentId);

  if (payment.subscriptionId && payment.sequenceType === "recurring") {
    return processSubscriptionPayment(payment, deps);
  }

  const orderId = typeof payment.metadata?.orderId === "string" ? payment.metadata.orderId : null;
  if (!orderId) return { kind: "ignored", reason: "betaling zonder orderId" };

  const order = await deps.store.getOrder(orderId);
  if (!order) return { kind: "ignored", reason: "order niet gevonden" };
  if (order.molliePaymentId !== payment.id) {
    return { kind: "ignored", reason: "betaling hoort niet (meer) bij deze order" };
  }

  // Terugbetalingen (worden via dezelfde webhook gemeld).
  if (payment.amountRefundedCents !== order.refundedCents) {
    await deps.store.setRefundedCents(order.id, payment.amountRefundedCents);
  }

  const target = mapPaymentStatus(payment.status);

  if (target === "paid") {
    if (payment.amountCents !== order.totalCents) {
      // Mag nooit gebeuren: wij maken de betaling zelf aan. Niet als betaald markeren.
      console.error(`[webhook] bedrag wijkt af voor order ${order.id}: ${payment.amountCents} vs ${order.totalCents}`);
      return { kind: "ignored", reason: "bedrag wijkt af van order" };
    }
    const transitioned = await deps.store.transitionPaymentStatus(
      order.id,
      ["open", "failed", "expired", "canceled"],
      "paid",
      payment.paidAt,
    );
    const fresh = (await deps.store.getOrder(order.id))!;
    if (fresh.paymentStatus !== "paid") {
      return { kind: "order", orderId: order.id, status: fresh.paymentStatus, transitioned, retry: true };
    }
    if (transitioned && fresh.discountCode) {
      await deps.store.redeemDiscountCode(fresh.discountCode).catch((e) => console.error("[webhook] kortingscode", e));
    }
    // Altijd (opnieuw) proberen: stappen die al klaar zijn worden overgeslagen.
    const postPayment = await runPostPaymentSteps(fresh, deps, payment);
    return { kind: "order", orderId: order.id, status: "paid", transitioned, postPayment, retry: postPayment.failed.length > 0 };
  }

  if (target === "open") {
    return { kind: "order", orderId: order.id, status: order.paymentStatus, transitioned: false, retry: false };
  }

  // failed / expired / canceled: alleen vanuit 'open'. Een betaalde order blijft betaald.
  const transitioned = await deps.store.transitionPaymentStatus(order.id, ["open"], target);
  const fresh = (await deps.store.getOrder(order.id))!;
  return { kind: "order", orderId: order.id, status: fresh.paymentStatus, transitioned, retry: false };
}

async function processSubscriptionPayment(payment: GatewayPayment, deps: PaymentDeps): Promise<ProcessResult> {
  const { store } = deps;
  const now = deps.now ?? (() => new Date());
  const subscription = await store.getSubscriptionByMollieId(payment.subscriptionId!);
  if (!subscription) return { kind: "ignored", reason: "abonnement niet gevonden" };

  const { previousStatus } = await store.recordSubscriptionPayment({
    molliePaymentId: payment.id,
    subscriptionId: subscription.id,
    status: payment.status,
    amountCents: payment.amountCents,
  });
  const result = { kind: "subscription_payment" as const, subscriptionId: subscription.id, status: payment.status, retry: false };
  if (previousStatus === payment.status) return result; // dubbele webhook

  const isFailure = (s: string | null) => s === "failed" || s === "expired" || s === "canceled";

  if (payment.status === "paid") {
    await store.updateSubscription(subscription.id, {
      failedPaymentCount: 0,
      status: subscription.status === "past_due" ? "active" : subscription.status,
    });
    return result;
  }

  if (isFailure(payment.status) && !isFailure(previousStatus)) {
    const count = subscription.failedPaymentCount + 1;
    const willPause = count >= MAX_FAILED_SUBSCRIPTION_PAYMENTS;
    const customer = await store.getCustomer(subscription.customerId);

    if (willPause && subscription.mollieSubscriptionId) {
      await deps.gateway.cancelSubscription(subscription.mollieCustomerId, subscription.mollieSubscriptionId);
    }
    await store.updateSubscription(subscription.id, {
      failedPaymentCount: count,
      status: willPause ? "paused" : "past_due",
      lastFailureReminderAt: now().toISOString(),
    });
    if (customer) {
      const mail = subscriptionPaymentFailedEmail(customer.firstName, count, willPause);
      await deps.mailer({ to: customer.email, ...mail, idempotencyKey: `sub-failed-${payment.id}` });
    }
  }
  return result;
}
