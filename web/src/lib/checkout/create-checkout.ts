import type { Catalog } from "@/lib/catalog";
import type { OrderStore } from "@/lib/orders/store";
import type { PaymentGateway } from "@/lib/payments/gateway";
import { webhookUrlFor } from "@/lib/payments/post-payment";
import { buildQuote, type DiscountInput } from "@/lib/pricing/quote";
import type { CheckoutRequest, CheckoutResponse } from "@/lib/types";

export class CheckoutError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = "CheckoutError";
  }
}

export interface CheckoutDeps {
  store: OrderStore;
  gateway: PaymentGateway;
  catalog: Catalog;
  siteUrl: string;
  siteName: string;
  lookupDiscount: (code: string) => Promise<DiscountInput | null>;
}

/** Minimumbedrag dat we via Mollie laten afrekenen. */
const MIN_TOTAL_CENTS = 100;

export async function createCheckout(request: CheckoutRequest, deps: CheckoutDeps): Promise<CheckoutResponse> {
  // Eerst de bestelling zelf controleren (pakket, personen, extra's, abonnement), vóór er iets in
  // de database gebeurt. Gooit PricingError bij ongeldige regels (route maakt daar een 400 van).
  buildQuote(request, deps.catalog);

  let discount: DiscountInput | null = null;
  if (request.discountCode) {
    discount = await deps.lookupDiscount(request.discountCode);
    if (!discount) throw new CheckoutError(400, "Deze kortingscode is ongeldig of verlopen.");
  }

  const quote = buildQuote(request, deps.catalog, discount);
  if (quote.totalCents < MIN_TOTAL_CENTS) throw new CheckoutError(400, "Het totaalbedrag is te laag om af te rekenen.");

  const { customer: c } = request;
  const customer = await deps.store.upsertCustomer({ email: c.email, firstName: c.firstName, lastName: c.lastName, phone: c.phone });

  // Voor een abonnement is een Mollie-klant nodig (eerste betaling legt het mandaat vast).
  let mollieCustomerId: string | null = null;
  if (quote.subscription) {
    mollieCustomerId = customer.mollieCustomerId;
    if (!mollieCustomerId) {
      const created = await deps.gateway.createCustomer({
        name: `${c.firstName} ${c.lastName}`,
        email: c.email,
        metadata: { customerId: customer.id },
      });
      mollieCustomerId = created.id;
      await deps.store.setCustomerMollieId(customer.id, mollieCustomerId);
    }
  }

  const order = await deps.store.createOrder({
    kind: "shop",
    customerId: customer.id,
    subtotalCents: quote.subtotalCents,
    discountCents: quote.discountCents,
    shippingCents: quote.shippingCents,
    totalCents: quote.totalCents,
    vat9Cents: quote.vat9Cents,
    vat21Cents: quote.vat21Cents,
    discountCode: quote.discountCode,
    email: c.email,
    firstName: c.firstName,
    lastName: c.lastName,
    phone: c.phone ?? null,
    street: c.street,
    houseNumber: c.houseNumber,
    postalCode: c.postalCode,
    city: c.city,
    country: c.country,
    mollieCustomerId,
    subscriptionPlanId: quote.subscription?.planId ?? null,
    subscriptionId: null,
    items: quote.lines.map((l) => ({
      lineType: l.lineType,
      refId: l.refId,
      name: l.name,
      quantity: l.quantity,
      unitPriceCents: l.unitPriceCents,
      totalCents: l.totalCents,
      gross9Cents: l.gross9Cents,
      gross21Cents: l.gross21Cents,
      vatCents: l.vatCents,
      // Onderdelen die de klant heeft weggelaten ("heb ik al"); staan ook in de pakbon niet meer.
      excludedProductIds: l.excludedProductIds ?? [],
      components: l.components,
    })),
  });

  const base = deps.siteUrl.replace(/\/$/, "");
  let payment: { id: string; checkoutUrl: string };
  try {
    payment = await deps.gateway.createPayment({
      amountCents: quote.totalCents,
      description: `Bestelling ${order.orderNumber} – ${deps.siteName}`,
      redirectUrl: `${base}/bedankt?order=${order.id}`,
      webhookUrl: webhookUrlFor(base),
      metadata: { orderId: order.id, orderNumber: String(order.orderNumber) },
      sequenceType: quote.subscription ? "first" : "oneoff",
      customerId: mollieCustomerId ?? undefined,
      idempotencyKey: `order-${order.id}`,
      locale: c.country === "BE" ? "nl_BE" : "nl_NL",
    });
  } catch (err) {
    await deps.store.transitionPaymentStatus(order.id, ["open"], "failed").catch(() => undefined);
    console.error(`[checkout] Mollie-betaling aanmaken mislukt voor order ${order.id}`, err);
    throw new CheckoutError(502, "De betaalprovider is even niet bereikbaar. Probeer het zo opnieuw.");
  }

  await deps.store.setMolliePaymentId(order.id, payment.id);
  return { orderId: order.id, checkoutUrl: payment.checkoutUrl };
}
