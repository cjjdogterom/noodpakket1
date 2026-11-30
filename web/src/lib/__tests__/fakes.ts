/* eslint-disable @typescript-eslint/no-unused-vars -- mock-signaturen moeten de echte parameters tonen */
// Testdubbels: nep-Mollie, spionerende adapters en een order-fabriek.
import { vi } from "vitest";
import type { Mailer } from "@/lib/email/send";
import type { FulfilmentAdapter, FulfilmentOrder } from "@/lib/fulfilment";
import type { InvoicingAdapter } from "@/lib/invoicing";
import { MemoryOrderStore } from "@/lib/orders/memory-store";
import type { OrderRecord } from "@/lib/orders/store";
import type { GatewayPayment, PaymentGateway } from "@/lib/payments/gateway";
import type { PaymentDeps } from "@/lib/payments/post-payment";
import { buildQuote } from "@/lib/pricing/quote";
import type { CheckoutRequest } from "@/lib/types";
import { testCatalog } from "./fixtures";

export class FakeMollie implements PaymentGateway {
  payments = new Map<string, GatewayPayment>();
  private seq = 0;
  createPayment = vi.fn(async (input: Parameters<PaymentGateway["createPayment"]>[0]) => {
    const id = `tr_test${++this.seq}`;
    this.payments.set(id, {
      id,
      status: "open",
      amountCents: input.amountCents,
      amountRefundedCents: 0,
      metadata: input.metadata,
      sequenceType: input.sequenceType ?? "oneoff",
      customerId: input.customerId,
    });
    return { id, checkoutUrl: `https://www.mollie.com/checkout/test-mode?id=${id}` };
  });
  getPayment = vi.fn(async (id: string) => {
    const p = this.payments.get(id);
    if (!p) throw new Error(`Mollie 404: ${id}`);
    return { ...p };
  });
  createCustomer = vi.fn(async (_input?: Parameters<PaymentGateway["createCustomer"]>[0]) => ({ id: `cst_test${++this.seq}` }));
  createSubscription = vi.fn(async (_input: Parameters<PaymentGateway["createSubscription"]>[0]) => ({ id: `sub_test${++this.seq}`, status: "active" }));
  cancelSubscription = vi.fn(async (_customerId: string, _subscriptionId: string) => undefined);
  createRefund = vi.fn(async (_paymentId: string, _amountCents: number, _description: string) => ({ id: `re_test${++this.seq}` }));

  /** Simuleert een statuswijziging aan Mollie-zijde (zoals in testmodus). */
  setStatus(id: string, patch: Partial<GatewayPayment>) {
    this.payments.set(id, { ...this.payments.get(id)!, ...patch });
  }
}

export function makeDeps(overrides: Partial<PaymentDeps> = {}) {
  const gateway = new FakeMollie();
  const store = new MemoryOrderStore();
  const fulfilment = { name: "spy", createShipment: vi.fn(async (_order: FulfilmentOrder) => ({ reference: "ship-1" })) } satisfies FulfilmentAdapter;
  const invoicing = { name: "spy", createInvoice: vi.fn(async (_order: OrderRecord) => ({ reference: "inv-1" })) } satisfies InvoicingAdapter;
  const mailer = vi.fn<Mailer>(async () => ({ id: "mail-1", delivered: true }));
  const deps: PaymentDeps = {
    gateway,
    store,
    fulfilment,
    invoicing,
    mailer,
    siteUrl: "https://shop.example.nl",
    now: () => new Date("2026-12-01T10:00:00Z"),
    ...overrides,
  };
  return { deps, gateway, store, fulfilment, invoicing, mailer };
}

export const testCustomer: CheckoutRequest["customer"] = {
  email: "test@example.nl",
  firstName: "Test",
  lastName: "Klant",
  street: "Teststraat",
  houseNumber: "1",
  postalCode: "1234 AB",
  city: "Teststad",
  country: "NL",
};

/** Maakt een open order met een Mollie-testbetaling, zoals /api/checkout dat doet (met het vaste testpakket). */
export async function createOpenOrder(
  ctx: ReturnType<typeof makeDeps>,
  lines: CheckoutRequest["lines"],
): Promise<{ order: OrderRecord; paymentId: string }> {
  const quote = buildQuote({ lines }, testCatalog);
  const customer = await ctx.store.upsertCustomer(testCustomer);
  const mollieCustomerId = quote.subscription ? (await ctx.gateway.createCustomer()).id : null;
  const order = await ctx.store.createOrder({
    kind: "shop",
    customerId: customer.id,
    subtotalCents: quote.subtotalCents,
    discountCents: quote.discountCents,
    shippingCents: quote.shippingCents,
    totalCents: quote.totalCents,
    vat9Cents: quote.vat9Cents,
    vat21Cents: quote.vat21Cents,
    discountCode: null,
    email: testCustomer.email,
    firstName: testCustomer.firstName,
    lastName: testCustomer.lastName,
    phone: null,
    street: testCustomer.street,
    houseNumber: testCustomer.houseNumber,
    postalCode: testCustomer.postalCode,
    city: testCustomer.city,
    country: "NL",
    mollieCustomerId,
    subscriptionPlanId: quote.subscription?.planId ?? null,
    subscriptionId: null,
    items: quote.lines.map((l) => ({ ...l, excludedProductIds: [] })),
  });
  const payment = await ctx.gateway.createPayment({
    amountCents: order.totalCents,
    description: "test",
    redirectUrl: "https://shop.example.nl/bedankt",
    metadata: { orderId: order.id },
    sequenceType: quote.subscription ? "first" : "oneoff",
    customerId: mollieCustomerId ?? undefined,
    idempotencyKey: order.id,
  });
  await ctx.store.setMolliePaymentId(order.id, payment.id);
  return { order: (await ctx.store.getOrder(order.id))!, paymentId: payment.id };
}
