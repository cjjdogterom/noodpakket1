// Opslag-poort voor orders en abonnementen. Supabase-implementatie: ./supabase-store.ts.
// Tests gebruiken ./memory-store.ts met exact dezelfde semantiek.
import type { ProductComponent } from "@/lib/catalog";

export type OrderPaymentStatus = "open" | "paid" | "failed" | "expired" | "canceled";
export type FulfilmentStatus = "unfulfilled" | "sent" | "packed" | "shipped" | "delivered" | "canceled";
export type SubscriptionStatus = "active" | "past_due" | "paused" | "canceled";
export type OrderStep = "stock" | "invoice" | "fulfilment" | "confirmation_email" | "subscription";

export interface OrderItemRecord {
  /**
   * "bundle"  = het noodpakket (refId "noodpakket", naam "{pakket} ({n} personen)", quantity 1).
   *             Oude orders kunnen hier nog een bundel-slug (basis/lite/pro/max) hebben.
   * "product" = één los product: een extra (upsell) bij het pakket (refId = product-id, direct na de
   *             pakketregel) of een regel in een gratis vervangorder.
   * "addon"   = alleen nog in oude orders (add-ons bestaan niet meer).
   * Voorraad (FEFO) en fulfilment lezen altijd `components` van ALLE regels, dus extra's gaan vanzelf mee.
   */
  lineType: "bundle" | "addon" | "subscription" | "product";
  refId: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  totalCents: number;
  gross9Cents: number;
  gross21Cents: number;
  vatCents: number;
  /** Alleen gevuld bij oude orders (configurator "heb je al"); nieuwe orders: altijd []. */
  excludedProductIds: string[];
  components: ProductComponent[];
}

export interface OrderRecord {
  id: string;
  orderNumber: number;
  kind: "shop" | "replacement";
  customerId: string;
  paymentStatus: OrderPaymentStatus;
  fulfilmentStatus: FulfilmentStatus;
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  vat9Cents: number;
  vat21Cents: number;
  refundedCents: number;
  discountCode: string | null;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  street: string;
  houseNumber: string;
  postalCode: string;
  city: string;
  country: "NL" | "BE";
  molliePaymentId: string | null;
  mollieCustomerId: string | null;
  subscriptionPlanId: string | null;
  subscriptionId: string | null;
  paidAt: string | null;
  invoiceRef: string | null;
  fulfilmentRef: string | null;
  createdAt: string;
  items: OrderItemRecord[];
}

export type NewOrder = Omit<
  OrderRecord,
  | "id"
  | "orderNumber"
  | "paymentStatus"
  | "fulfilmentStatus"
  | "refundedCents"
  | "molliePaymentId"
  | "paidAt"
  | "invoiceRef"
  | "fulfilmentRef"
  | "createdAt"
> & { paymentStatus?: OrderPaymentStatus; paidAt?: string | null };

export interface SubscriptionRecord {
  id: string;
  customerId: string;
  originOrderId: string;
  planId: string;
  status: SubscriptionStatus;
  amountCents: number;
  interval: string;
  mollieCustomerId: string;
  mollieSubscriptionId: string | null;
  mollieMandateId: string | null;
  startedAt: string;
  nextReplacementAt: string;
  failedPaymentCount: number;
  lastFailureReminderAt: string | null;
}

export interface CustomerInput {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
}

export interface CustomerRecord extends CustomerInput {
  id: string;
  mollieCustomerId: string | null;
}

export interface OrderStore {
  upsertCustomer(input: CustomerInput): Promise<CustomerRecord>;
  setCustomerMollieId(customerId: string, mollieCustomerId: string): Promise<void>;

  createOrder(order: NewOrder): Promise<OrderRecord>;
  getOrder(id: string): Promise<OrderRecord | null>;
  setMolliePaymentId(orderId: string, paymentId: string): Promise<void>;
  /**
   * Atomische statusovergang: alleen als de huidige status in `from` zit.
   * Geeft true als de overgang nu is uitgevoerd (basis voor idempotentie).
   */
  transitionPaymentStatus(
    orderId: string,
    from: OrderPaymentStatus[],
    to: OrderPaymentStatus,
    paidAt?: string,
  ): Promise<boolean>;
  setRefundedCents(orderId: string, cents: number): Promise<void>;
  setOrderRefs(orderId: string, refs: { invoiceRef?: string; fulfilmentRef?: string; fulfilmentStatus?: FulfilmentStatus }): Promise<void>;

  /** Claimt een vervolgstap; true = deze aanroeper voert hem uit. */
  claimStep(orderId: string, step: OrderStep): Promise<boolean>;
  completeStep(orderId: string, step: OrderStep, result?: string): Promise<void>;
  failStep(orderId: string, step: OrderStep, error: string): Promise<void>;

  /** FEFO-afboeking; idempotent op databaseniveau. */
  deductStock(orderId: string): Promise<{ alreadyDone: boolean; shortages: Array<{ productId: string; missing: number }> }>;
  redeemDiscountCode(code: string): Promise<boolean>;

  createSubscription(input: Omit<SubscriptionRecord, "id" | "failedPaymentCount" | "lastFailureReminderAt">): Promise<SubscriptionRecord>;
  getSubscriptionByOriginOrder(orderId: string): Promise<SubscriptionRecord | null>;
  getSubscriptionByMollieId(mollieSubscriptionId: string): Promise<SubscriptionRecord | null>;
  updateSubscription(id: string, patch: Partial<Omit<SubscriptionRecord, "id">>): Promise<void>;
  /** Legt de status van een abonnementsbetaling vast en geeft de vorige status terug (null = nieuw). */
  recordSubscriptionPayment(input: {
    molliePaymentId: string;
    subscriptionId: string;
    status: string;
    amountCents: number;
  }): Promise<{ previousStatus: string | null }>;
  getCustomer(id: string): Promise<CustomerRecord | null>;
  /** Product-id → toelichting, alleen voor producten die als gevaarlijke goederen gemarkeerd zijn. */
  getDangerousGoods(productIds: string[]): Promise<Record<string, string>>;
}
