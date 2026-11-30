// Poort naar de betaalprovider. De rest van de code praat alleen met deze interface,
// zodat tests een nep-implementatie kunnen gebruiken en Mollie vervangbaar blijft.

export type GatewayPaymentStatus = "open" | "pending" | "authorized" | "paid" | "failed" | "expired" | "canceled";

export interface GatewayPayment {
  id: string;
  status: GatewayPaymentStatus;
  amountCents: number;
  amountRefundedCents: number;
  metadata: Record<string, unknown> | null;
  sequenceType: "oneoff" | "first" | "recurring";
  customerId?: string;
  mandateId?: string;
  subscriptionId?: string;
  paidAt?: string;
}

export interface CreatePaymentInput {
  amountCents: number;
  description: string;
  redirectUrl: string;
  /** Weggelaten als de site op localhost draait (Mollie kan die niet bereiken). */
  webhookUrl?: string;
  metadata: Record<string, string>;
  /** "first" = eerste betaling van een abonnement (maakt een mandaat aan). */
  sequenceType?: "oneoff" | "first";
  customerId?: string;
  idempotencyKey: string;
  locale?: "nl_NL" | "nl_BE";
}

export interface CreateSubscriptionInput {
  customerId: string;
  mandateId?: string;
  amountCents: number;
  interval: string;
  description: string;
  startDate: string; // YYYY-MM-DD
  webhookUrl?: string;
  metadata: Record<string, string>;
  idempotencyKey: string;
}

export interface PaymentGateway {
  createPayment(input: CreatePaymentInput): Promise<{ id: string; checkoutUrl: string }>;
  getPayment(id: string): Promise<GatewayPayment>;
  createCustomer(input: { name: string; email: string; metadata?: Record<string, string> }): Promise<{ id: string }>;
  createSubscription(input: CreateSubscriptionInput): Promise<{ id: string; status: string }>;
  cancelSubscription(customerId: string, subscriptionId: string): Promise<void>;
  createRefund(paymentId: string, amountCents: number, description: string): Promise<{ id: string }>;
}
