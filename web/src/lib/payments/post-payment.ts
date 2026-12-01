// Vervolgstappen na een geslaagde betaling. Elke stap is idempotent via OrderStore.claimStep:
// een stap die al klaar is wordt overgeslagen, een mislukte stap wordt bij de volgende
// webhook-retry (of handmatig via /admin) opnieuw geprobeerd.
import { orderConfirmationEmail, replacementOrderEmail } from "@/emails/customer";
import { newOrderOwnerEmail, opsAlertEmail } from "@/emails/owner";
import { env } from "@/lib/env";
import { getCatalog } from "@/lib/catalog";
import { addInterval, addMonths, toIsoDate } from "@/lib/dates";
import { sendOwnerEmail, type Mailer } from "@/lib/email/send";
import { toFulfilmentOrder, type FulfilmentAdapter } from "@/lib/fulfilment";
import type { InvoicingAdapter } from "@/lib/invoicing";
import type { OrderRecord, OrderStep, OrderStore } from "@/lib/orders/store";
import type { GatewayPayment, PaymentGateway } from "./gateway";

/** Om de hoeveel maanden een abonnee een vervangorder krijgt. */
export const REPLACEMENT_INTERVAL_MONTHS = 6;

export interface PaymentDeps {
  gateway: PaymentGateway;
  store: OrderStore;
  fulfilment: FulfilmentAdapter;
  invoicing: InvoicingAdapter;
  mailer: Mailer;
  /** Basis-URL van de site, voor webhook-URL's. */
  siteUrl: string;
  now?: () => Date;
}

export type StepOutcome = "done" | "skipped" | "failed" | "not_applicable";

export interface PostPaymentResult {
  steps: Partial<Record<OrderStep, StepOutcome>>;
  failed: OrderStep[];
}

export function webhookUrlFor(siteUrl: string): string | undefined {
  // Mollie weigert webhook-URL's die het niet kan bereiken (localhost).
  if (/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?/i.test(siteUrl)) return undefined;
  return `${siteUrl.replace(/\/$/, "")}/api/webhooks/mollie`;
}

export async function runPostPaymentSteps(
  order: OrderRecord,
  deps: PaymentDeps,
  payment?: GatewayPayment,
): Promise<PostPaymentResult> {
  const { store } = deps;
  const now = deps.now ?? (() => new Date());
  const steps: PostPaymentResult["steps"] = {};

  if (order.paymentStatus !== "paid") {
    throw new Error(`Order ${order.id} is niet betaald; vervolgstappen niet uitgevoerd.`);
  }

  async function run(step: OrderStep, fn: () => Promise<string | undefined>) {
    if (!(await store.claimStep(order.id, step))) {
      steps[step] = "skipped";
      return;
    }
    try {
      const result = await fn();
      await store.completeStep(order.id, step, result);
      steps[step] = "done";
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[post-payment] order ${order.id} stap ${step} mislukt: ${message}`);
      await store.failStep(order.id, step, message);
      steps[step] = "failed";
    }
  }

  // 1. Voorraad afboeken (FEFO, in de database).
  await run("stock", async () => {
    const { alreadyDone, shortages } = await store.deductStock(order.id);
    if (shortages.length) {
      await sendOwnerEmail(
        opsAlertEmail(
          `Te weinig voorraad voor order #${order.orderNumber}`,
          shortages.map((s) => `${s.productId}: ${s.missing} st. tekort (staat als backorder)`),
        ),
        deps.mailer,
      ).catch((e) => console.error("[post-payment] voorraadalert niet verstuurd", e));
    }
    return alreadyDone ? "al afgeboekt" : `tekorten: ${shortages.length}`;
  });

  // 2. Factuur (niet voor gratis vervangorders).
  if (order.totalCents > 0) {
    await run("invoice", async () => {
      const { reference } = await deps.invoicing.createInvoice(order);
      await store.setOrderRefs(order.id, { invoiceRef: reference });
      return `${deps.invoicing.name}:${reference}`;
    });
  } else {
    steps.invoice = "not_applicable";
  }

  // 3. Doorsturen naar fulfilment (incl. vlag gevaarlijke goederen).
  await run("fulfilment", async () => {
    const productIds = [...new Set(order.items.flatMap((i) => i.components.map((c) => c.productId)))];
    const dangerous = await store.getDangerousGoods(productIds);
    const { reference } = await deps.fulfilment.createShipment(toFulfilmentOrder(order, dangerous));
    await store.setOrderRefs(order.id, { fulfilmentRef: reference, fulfilmentStatus: "sent" });
    return `${deps.fulfilment.name}:${reference}`;
  });

  // 4. Bevestigingsmail.
  await run("confirmation_email", async () => {
    const mail = order.kind === "replacement" ? replacementOrderEmail(order) : orderConfirmationEmail(order);
    const { id } = await deps.mailer({ to: order.email, ...mail, idempotencyKey: `order-confirmation-${order.id}` });
    return id ?? "console";
  });

  // 4b. Melding aan de eigenaar, één keer per order (alleen als de bevestiging in déze run is verstuurd).
  if (order.kind === "shop" && steps.confirmation_email === "done") {
    const to = env.orderNotifyEmail();
    if (to) {
      try {
        await deps.mailer({ to, ...newOrderOwnerEmail(order), idempotencyKey: `order-owner-${order.id}` });
      } catch (err) {
        // Een gemiste melding mag de bestelling nooit laten mislukken.
        console.error(`[post-payment] melding nieuwe bestelling ${order.id} mislukt`, err);
      }
    }
  }

  // 5. Abonnement starten bij Mollie (alleen bij een eerste betaling met abonnement).
  if (order.kind === "shop" && order.subscriptionPlanId) {
    await run("subscription", () => startSubscription(order, deps, now(), payment));
  } else {
    steps.subscription = "not_applicable";
  }

  const failed = (Object.entries(steps) as Array<[OrderStep, StepOutcome]>)
    .filter(([, outcome]) => outcome === "failed")
    .map(([step]) => step);
  return { steps, failed };
}

async function startSubscription(order: OrderRecord, deps: PaymentDeps, now: Date, payment?: GatewayPayment) {
  const { store, gateway } = deps;
  const item = order.items.find((i) => i.lineType === "subscription");
  if (!item) throw new Error("Order heeft een abonnementsplan maar geen abonnementsregel");

  const firstPayment = payment ?? (order.molliePaymentId ? await gateway.getPayment(order.molliePaymentId) : undefined);
  const mollieCustomerId = firstPayment?.customerId ?? order.mollieCustomerId;
  if (!mollieCustomerId) throw new Error("Geen Mollie-klant bekend voor dit abonnement");

  const interval = intervalForPlan(order.subscriptionPlanId!);
  const paidAt = order.paidAt ? new Date(order.paidAt) : now;

  let subscription = await store.getSubscriptionByOriginOrder(order.id);
  if (!subscription) {
    subscription = await store.createSubscription({
      customerId: order.customerId,
      originOrderId: order.id,
      planId: order.subscriptionPlanId!,
      status: "active",
      amountCents: item.unitPriceCents,
      interval,
      mollieCustomerId,
      mollieSubscriptionId: null,
      mollieMandateId: firstPayment?.mandateId ?? null,
      startedAt: paidAt.toISOString(),
      nextReplacementAt: addMonths(new Date(paidAt), REPLACEMENT_INTERVAL_MONTHS).toISOString(),
    });
  }
  if (subscription.mollieSubscriptionId) return `bestond al: ${subscription.mollieSubscriptionId}`;

  // De eerste termijn is in deze betaling al voldaan; Mollie int vanaf de volgende termijn.
  const created = await gateway.createSubscription({
    customerId: mollieCustomerId,
    mandateId: firstPayment?.mandateId,
    amountCents: item.unitPriceCents,
    interval,
    description: `Altijd vers, order ${order.orderNumber}`,
    startDate: toIsoDate(addInterval(paidAt, interval)),
    webhookUrl: webhookUrlFor(deps.siteUrl),
    metadata: { subscriptionId: subscription.id, originOrderId: order.id },
    idempotencyKey: `subscription-${order.id}`,
  });
  await store.updateSubscription(subscription.id, { mollieSubscriptionId: created.id });
  return created.id;
}

/** Interval van het plan uit de catalogus. */
function intervalForPlan(planId: string): string {
  const plan = getCatalog().plans.get(planId);
  if (!plan) throw new Error(`Onbekend abonnementsplan: ${planId}`);
  return plan.interval;
}
