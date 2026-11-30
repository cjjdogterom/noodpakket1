import createMollieClient, { type MollieClient, type Payment } from "@mollie/api-client";
import { mollieConfig } from "@/lib/env";
import { centsToMollieValue, mollieValueToCents } from "@/lib/money";
import type { GatewayPayment, GatewayPaymentStatus, PaymentGateway } from "./gateway";

const EUR = "EUR";

let client: MollieClient | null = null;
function getClient(): MollieClient {
  if (client) return client;
  const { apiKey } = mollieConfig();
  client = createMollieClient({ apiKey });
  return client;
}

function toGatewayPayment(p: Payment): GatewayPayment {
  return {
    id: p.id,
    status: p.status as GatewayPaymentStatus,
    amountCents: mollieValueToCents(p.amount.value),
    amountRefundedCents: p.amountRefunded ? mollieValueToCents(p.amountRefunded.value) : 0,
    metadata: (p.metadata ?? null) as Record<string, unknown> | null,
    sequenceType: p.sequenceType as GatewayPayment["sequenceType"],
    customerId: p.customerId ?? undefined,
    mandateId: p.mandateId ?? undefined,
    subscriptionId: p.subscriptionId ?? undefined,
    paidAt: p.paidAt ?? undefined,
  };
}

/** Mollie-implementatie van de betaalpoort. Gebruik in ontwikkeling ALLEEN test_-sleutels. */
export class MollieGateway implements PaymentGateway {
  async createPayment(input: Parameters<PaymentGateway["createPayment"]>[0]) {
    const payment = await getClient().payments.create({
      amount: { currency: EUR, value: centsToMollieValue(input.amountCents) },
      description: input.description,
      redirectUrl: input.redirectUrl,
      webhookUrl: input.webhookUrl,
      metadata: input.metadata,
      locale: input.locale ?? "nl_NL",
      sequenceType: input.sequenceType === "first" ? "first" : "oneoff",
      customerId: input.customerId,
      idempotencyKey: input.idempotencyKey,
    } as Parameters<MollieClient["payments"]["create"]>[0]);
    const checkoutUrl = payment.getCheckoutUrl();
    if (!checkoutUrl) throw new Error(`Mollie gaf geen checkout-URL voor betaling ${payment.id}`);
    return { id: payment.id, checkoutUrl };
  }

  async getPayment(id: string) {
    return toGatewayPayment(await getClient().payments.get(id));
  }

  async createCustomer(input: { name: string; email: string; metadata?: Record<string, string> }) {
    const customer = await getClient().customers.create({
      name: input.name,
      email: input.email,
      metadata: input.metadata,
    });
    return { id: customer.id };
  }

  async createSubscription(input: Parameters<PaymentGateway["createSubscription"]>[0]) {
    const sub = await getClient().customerSubscriptions.create({
      customerId: input.customerId,
      mandateId: input.mandateId,
      amount: { currency: EUR, value: centsToMollieValue(input.amountCents) },
      interval: input.interval,
      description: input.description,
      startDate: input.startDate,
      webhookUrl: input.webhookUrl,
      metadata: input.metadata,
      idempotencyKey: input.idempotencyKey,
    } as Parameters<MollieClient["customerSubscriptions"]["create"]>[0]);
    return { id: sub.id, status: String(sub.status) };
  }

  async cancelSubscription(customerId: string, subscriptionId: string) {
    await getClient().customerSubscriptions.cancel(subscriptionId, { customerId });
  }

  async createRefund(paymentId: string, amountCents: number, description: string) {
    const refund = await getClient().paymentRefunds.create({
      paymentId,
      amount: { currency: EUR, value: centsToMollieValue(amountCents) },
      description,
    });
    return { id: refund.id };
  }
}

let gateway: PaymentGateway | null = null;
export function getPaymentGateway(): PaymentGateway {
  gateway ??= new MollieGateway();
  return gateway;
}
