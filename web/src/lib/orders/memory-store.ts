// In-memory implementatie van OrderStore met dezelfde semantiek als de Supabase-versie.
// Bedoeld voor tests en lokale experimenten; NIET in productie gebruiken.
import { randomUUID } from "node:crypto";
import { dangerousGoods } from "@/lib/catalog";
import type {
  CustomerInput,
  CustomerRecord,
  NewOrder,
  OrderPaymentStatus,
  OrderRecord,
  OrderStep,
  OrderStore,
  SubscriptionRecord,
} from "./store";

interface StepState {
  status: "running" | "done" | "failed";
  attempts: number;
  result?: string;
  lastError?: string;
}

export class MemoryOrderStore implements OrderStore {
  customers = new Map<string, CustomerRecord>();
  orders = new Map<string, OrderRecord>();
  steps = new Map<string, StepState>();
  subscriptions = new Map<string, SubscriptionRecord>();
  subscriptionPayments = new Map<string, { subscriptionId: string; status: string; amountCents: number }>();
  stockDeducted = new Set<string>();
  /** Telt hoe vaak voorraad écht is afgeboekt (voor idempotentie-tests). */
  stockDeductions = 0;
  /** Per order: wat er is afgeboekt per product (zelfde aggregatie als deduct_stock_fefo in SQL). */
  deductedComponents = new Map<string, Record<string, number>>();
  discountRedemptions = new Map<string, number>();
  private nextOrderNumber = 10001;

  async upsertCustomer(input: CustomerInput) {
    const email = input.email.toLowerCase();
    const existing = [...this.customers.values()].find((c) => c.email === email);
    if (existing) {
      Object.assign(existing, { firstName: input.firstName, lastName: input.lastName, phone: input.phone ?? existing.phone });
      return { ...existing };
    }
    const customer: CustomerRecord = { id: randomUUID(), email, firstName: input.firstName, lastName: input.lastName, phone: input.phone ?? null, mollieCustomerId: null };
    this.customers.set(customer.id, customer);
    return { ...customer };
  }

  async getCustomer(id: string) {
    const c = this.customers.get(id);
    return c ? { ...c } : null;
  }

  async setCustomerMollieId(customerId: string, mollieCustomerId: string) {
    const c = this.customers.get(customerId);
    if (c) c.mollieCustomerId = mollieCustomerId;
  }

  async createOrder(order: NewOrder) {
    const record: OrderRecord = {
      ...order,
      id: randomUUID(),
      orderNumber: this.nextOrderNumber++,
      paymentStatus: order.paymentStatus ?? "open",
      fulfilmentStatus: "unfulfilled",
      refundedCents: 0,
      molliePaymentId: null,
      paidAt: order.paidAt ?? null,
      invoiceRef: null,
      fulfilmentRef: null,
      createdAt: new Date().toISOString(),
      items: order.items.map((i) => ({ ...i, components: i.components.map((c) => ({ ...c })) })),
    };
    this.orders.set(record.id, record);
    return structuredClone(record);
  }

  async getOrder(id: string) {
    const o = this.orders.get(id);
    return o ? structuredClone(o) : null;
  }

  async setMolliePaymentId(orderId: string, paymentId: string) {
    this.orders.get(orderId)!.molliePaymentId = paymentId;
  }

  async transitionPaymentStatus(orderId: string, from: OrderPaymentStatus[], to: OrderPaymentStatus, paidAt?: string) {
    const o = this.orders.get(orderId);
    if (!o || !from.includes(o.paymentStatus)) return false;
    o.paymentStatus = to;
    if (to === "paid") o.paidAt = paidAt ?? new Date().toISOString();
    return true;
  }

  async setRefundedCents(orderId: string, cents: number) {
    this.orders.get(orderId)!.refundedCents = cents;
  }

  async setOrderRefs(orderId: string, refs: { invoiceRef?: string; fulfilmentRef?: string; fulfilmentStatus?: OrderRecord["fulfilmentStatus"] }) {
    const o = this.orders.get(orderId)!;
    if (refs.invoiceRef !== undefined) o.invoiceRef = refs.invoiceRef;
    if (refs.fulfilmentRef !== undefined) o.fulfilmentRef = refs.fulfilmentRef;
    if (refs.fulfilmentStatus !== undefined) o.fulfilmentStatus = refs.fulfilmentStatus;
  }

  async claimStep(orderId: string, step: OrderStep) {
    const key = `${orderId}:${step}`;
    const s = this.steps.get(key);
    if (!s) {
      this.steps.set(key, { status: "running", attempts: 1 });
      return true;
    }
    if (s.status === "failed") {
      s.status = "running";
      s.attempts += 1;
      return true;
    }
    return false;
  }

  async completeStep(orderId: string, step: OrderStep, result?: string) {
    const s = this.steps.get(`${orderId}:${step}`);
    if (s) Object.assign(s, { status: "done", result, lastError: undefined });
  }

  async failStep(orderId: string, step: OrderStep, error: string) {
    const s = this.steps.get(`${orderId}:${step}`);
    if (s) Object.assign(s, { status: "failed", lastError: error });
  }

  stepStatus(orderId: string, step: OrderStep) {
    return this.steps.get(`${orderId}:${step}`);
  }

  async deductStock(orderId: string) {
    if (this.stockDeducted.has(orderId)) return { alreadyDone: true, shortages: [] };
    const o = this.orders.get(orderId);
    if (!o || o.paymentStatus !== "paid") throw new Error(`order ${orderId} is niet betaald`);
    this.stockDeducted.add(orderId);
    this.stockDeductions += 1;
    // Zoals de SQL-functie: som van alle componenten over ALLE orderregels (pakket, add-on, extra product).
    const totals: Record<string, number> = {};
    for (const item of o.items) {
      for (const c of item.components) totals[c.productId] = (totals[c.productId] ?? 0) + c.quantity;
    }
    this.deductedComponents.set(orderId, totals);
    return { alreadyDone: false, shortages: [] };
  }

  async redeemDiscountCode(code: string) {
    this.discountRedemptions.set(code, (this.discountRedemptions.get(code) ?? 0) + 1);
    return true;
  }

  async createSubscription(input: Omit<SubscriptionRecord, "id" | "failedPaymentCount" | "lastFailureReminderAt">) {
    if ([...this.subscriptions.values()].some((s) => s.originOrderId === input.originOrderId)) {
      throw new Error("duplicate key value violates unique constraint subscriptions_origin_order_id_key");
    }
    const sub: SubscriptionRecord = { ...input, id: randomUUID(), failedPaymentCount: 0, lastFailureReminderAt: null };
    this.subscriptions.set(sub.id, sub);
    return { ...sub };
  }

  async getSubscriptionByOriginOrder(orderId: string) {
    const s = [...this.subscriptions.values()].find((x) => x.originOrderId === orderId);
    return s ? { ...s } : null;
  }

  async getSubscriptionByMollieId(mollieSubscriptionId: string) {
    const s = [...this.subscriptions.values()].find((x) => x.mollieSubscriptionId === mollieSubscriptionId);
    return s ? { ...s } : null;
  }

  async updateSubscription(id: string, patch: Partial<Omit<SubscriptionRecord, "id">>) {
    const s = this.subscriptions.get(id);
    if (s) Object.assign(s, Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)));
  }

  async recordSubscriptionPayment(input: { molliePaymentId: string; subscriptionId: string; status: string; amountCents: number }) {
    const prev = this.subscriptionPayments.get(input.molliePaymentId);
    this.subscriptionPayments.set(input.molliePaymentId, {
      subscriptionId: input.subscriptionId,
      status: input.status,
      amountCents: input.amountCents,
    });
    return { previousStatus: prev?.status ?? null };
  }

  async getDangerousGoods(productIds: string[]) {
    return Object.fromEntries(productIds.filter((id) => id in dangerousGoods).map((id) => [id, dangerousGoods[id]]));
  }
}
