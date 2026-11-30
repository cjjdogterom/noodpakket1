import type { SupabaseClient } from "@supabase/supabase-js";
import { check, checkRow, getServiceSupabase } from "@/lib/supabase/server";
import type {
  CustomerInput,
  CustomerRecord,
  NewOrder,
  OrderItemRecord,
  OrderPaymentStatus,
  OrderRecord,
  OrderStep,
  OrderStore,
  SubscriptionRecord,
} from "./store";

/* Rij-typen zoals ze in Postgres staan (snake_case). */
interface OrderRow {
  id: string;
  order_number: number;
  kind: OrderRecord["kind"];
  customer_id: string;
  payment_status: OrderRecord["paymentStatus"];
  fulfilment_status: OrderRecord["fulfilmentStatus"];
  subtotal_cents: number;
  discount_cents: number;
  shipping_cents: number;
  total_cents: number;
  vat_9_cents: number;
  vat_21_cents: number;
  refunded_cents: number;
  discount_code: string | null;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  street: string;
  house_number: string;
  postal_code: string;
  city: string;
  country: "NL" | "BE";
  mollie_payment_id: string | null;
  mollie_customer_id: string | null;
  subscription_plan_id: string | null;
  subscription_id: string | null;
  paid_at: string | null;
  invoice_ref: string | null;
  fulfilment_ref: string | null;
  created_at: string;
  order_items?: OrderItemRow[];
}

interface OrderItemRow {
  line_type: OrderItemRecord["lineType"];
  ref_id: string;
  name: string;
  quantity: number;
  unit_price_cents: number;
  total_cents: number;
  gross_9_cents: number;
  gross_21_cents: number;
  vat_cents: number;
  excluded_product_ids: string[];
  components: OrderItemRecord["components"];
}

interface SubscriptionRow {
  id: string;
  customer_id: string;
  origin_order_id: string;
  plan_id: string;
  status: SubscriptionRecord["status"];
  amount_cents: number;
  interval: string;
  mollie_customer_id: string;
  mollie_subscription_id: string | null;
  mollie_mandate_id: string | null;
  started_at: string;
  next_replacement_at: string;
  failed_payment_count: number;
  last_failure_reminder_at: string | null;
}

interface CustomerRow {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  mollie_customer_id: string | null;
}

export function orderFromRow(row: OrderRow): OrderRecord {
  return {
    id: row.id,
    orderNumber: row.order_number,
    kind: row.kind,
    customerId: row.customer_id,
    paymentStatus: row.payment_status,
    fulfilmentStatus: row.fulfilment_status,
    subtotalCents: row.subtotal_cents,
    discountCents: row.discount_cents,
    shippingCents: row.shipping_cents,
    totalCents: row.total_cents,
    vat9Cents: row.vat_9_cents,
    vat21Cents: row.vat_21_cents,
    refundedCents: row.refunded_cents,
    discountCode: row.discount_code,
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    phone: row.phone,
    street: row.street,
    houseNumber: row.house_number,
    postalCode: row.postal_code,
    city: row.city,
    country: row.country,
    molliePaymentId: row.mollie_payment_id,
    mollieCustomerId: row.mollie_customer_id,
    subscriptionPlanId: row.subscription_plan_id,
    subscriptionId: row.subscription_id,
    paidAt: row.paid_at,
    invoiceRef: row.invoice_ref,
    fulfilmentRef: row.fulfilment_ref,
    createdAt: row.created_at,
    items: (row.order_items ?? []).map((i) => ({
      lineType: i.line_type,
      refId: i.ref_id,
      name: i.name,
      quantity: i.quantity,
      unitPriceCents: i.unit_price_cents,
      totalCents: i.total_cents,
      gross9Cents: i.gross_9_cents,
      gross21Cents: i.gross_21_cents,
      vatCents: i.vat_cents,
      excludedProductIds: i.excluded_product_ids ?? [],
      components: i.components ?? [],
    })),
  };
}

function subscriptionFromRow(row: SubscriptionRow): SubscriptionRecord {
  return {
    id: row.id,
    customerId: row.customer_id,
    originOrderId: row.origin_order_id,
    planId: row.plan_id,
    status: row.status,
    amountCents: row.amount_cents,
    interval: row.interval,
    mollieCustomerId: row.mollie_customer_id,
    mollieSubscriptionId: row.mollie_subscription_id,
    mollieMandateId: row.mollie_mandate_id,
    startedAt: row.started_at,
    nextReplacementAt: row.next_replacement_at,
    failedPaymentCount: row.failed_payment_count,
    lastFailureReminderAt: row.last_failure_reminder_at,
  };
}

function customerFromRow(row: CustomerRow): CustomerRecord {
  return {
    id: row.id,
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    phone: row.phone,
    mollieCustomerId: row.mollie_customer_id,
  };
}

const SUBSCRIPTION_FIELDS: Record<keyof Omit<SubscriptionRecord, "id">, keyof SubscriptionRow> = {
  customerId: "customer_id",
  originOrderId: "origin_order_id",
  planId: "plan_id",
  status: "status",
  amountCents: "amount_cents",
  interval: "interval",
  mollieCustomerId: "mollie_customer_id",
  mollieSubscriptionId: "mollie_subscription_id",
  mollieMandateId: "mollie_mandate_id",
  startedAt: "started_at",
  nextReplacementAt: "next_replacement_at",
  failedPaymentCount: "failed_payment_count",
  lastFailureReminderAt: "last_failure_reminder_at",
};

function subscriptionPatchToRow(patch: Partial<Omit<SubscriptionRecord, "id">>) {
  const row: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(patch)) {
    const column = SUBSCRIPTION_FIELDS[key as keyof typeof SUBSCRIPTION_FIELDS];
    if (column && value !== undefined) row[column] = value;
  }
  return row;
}

export const ORDER_SELECT = "*, order_items(*)";

export class SupabaseOrderStore implements OrderStore {
  constructor(private readonly db: SupabaseClient = getServiceSupabase()) {}

  async upsertCustomer(input: CustomerInput): Promise<CustomerRecord> {
    const email = input.email.trim().toLowerCase();
    const existing = check(
      await this.db.from("customers").select("*").ilike("email", email).maybeSingle<CustomerRow>(),
      "klant zoeken",
    );
    if (existing) {
      const updated = checkRow(
        await this.db
          .from("customers")
          .update({ first_name: input.firstName, last_name: input.lastName, phone: input.phone ?? existing.phone })
          .eq("id", existing.id)
          .select("*")
          .single<CustomerRow>(),
        "klant bijwerken",
      );
      return customerFromRow(updated);
    }
    const created = checkRow(
      await this.db
        .from("customers")
        .insert({ email, first_name: input.firstName, last_name: input.lastName, phone: input.phone ?? null })
        .select("*")
        .single<CustomerRow>(),
      "klant aanmaken",
    );
    return customerFromRow(created);
  }

  async getCustomer(id: string) {
    const row = check(await this.db.from("customers").select("*").eq("id", id).maybeSingle<CustomerRow>(), "klant lezen");
    return row ? customerFromRow(row) : null;
  }

  async setCustomerMollieId(customerId: string, mollieCustomerId: string) {
    check(
      await this.db.from("customers").update({ mollie_customer_id: mollieCustomerId }).eq("id", customerId),
      "Mollie-klant opslaan",
    );
  }

  async createOrder(order: NewOrder): Promise<OrderRecord> {
    const row = checkRow(
      await this.db
        .from("orders")
        .insert({
          kind: order.kind,
          customer_id: order.customerId,
          payment_status: order.paymentStatus ?? "open",
          paid_at: order.paidAt ?? null,
          subtotal_cents: order.subtotalCents,
          discount_cents: order.discountCents,
          shipping_cents: order.shippingCents,
          total_cents: order.totalCents,
          vat_9_cents: order.vat9Cents,
          vat_21_cents: order.vat21Cents,
          discount_code: order.discountCode,
          email: order.email,
          first_name: order.firstName,
          last_name: order.lastName,
          phone: order.phone,
          street: order.street,
          house_number: order.houseNumber,
          postal_code: order.postalCode,
          city: order.city,
          country: order.country,
          mollie_customer_id: order.mollieCustomerId,
          subscription_plan_id: order.subscriptionPlanId,
          subscription_id: order.subscriptionId,
        })
        .select("*")
        .single<OrderRow>(),
      "order aanmaken",
    );

    if (order.items.length) {
      const itemsResult = await this.db.from("order_items").insert(
        order.items.map((i) => ({
          order_id: row.id,
          line_type: i.lineType,
          ref_id: i.refId,
          name: i.name,
          quantity: i.quantity,
          unit_price_cents: i.unitPriceCents,
          total_cents: i.totalCents,
          gross_9_cents: i.gross9Cents,
          gross_21_cents: i.gross21Cents,
          vat_cents: i.vatCents,
          excluded_product_ids: i.excludedProductIds,
          components: i.components,
        })),
      );
      if (itemsResult.error) {
        // Geen transacties via PostgREST: ruim de half aangemaakte order op.
        await this.db.from("orders").delete().eq("id", row.id);
        throw new Error(`Supabase (orderregels aanmaken): ${itemsResult.error.message}`);
      }
    }
    const created = await this.getOrder(row.id);
    if (!created) throw new Error(`Order ${row.id} niet teruggevonden na aanmaken`);
    return created;
  }

  async getOrder(id: string) {
    const row = check(
      await this.db.from("orders").select(ORDER_SELECT).eq("id", id).maybeSingle<OrderRow>(),
      "order lezen",
    );
    return row ? orderFromRow(row) : null;
  }

  async setMolliePaymentId(orderId: string, paymentId: string) {
    check(await this.db.from("orders").update({ mollie_payment_id: paymentId }).eq("id", orderId), "betaal-id opslaan");
  }

  async transitionPaymentStatus(orderId: string, from: OrderPaymentStatus[], to: OrderPaymentStatus, paidAt?: string) {
    const patch: Record<string, unknown> = { payment_status: to };
    if (to === "paid") patch.paid_at = paidAt ?? new Date().toISOString();
    const rows = check(
      await this.db.from("orders").update(patch).eq("id", orderId).in("payment_status", from).select("id"),
      "orderstatus bijwerken",
    );
    return (rows ?? []).length > 0;
  }

  async setRefundedCents(orderId: string, cents: number) {
    check(await this.db.from("orders").update({ refunded_cents: cents }).eq("id", orderId), "terugbetaling opslaan");
  }

  async setOrderRefs(orderId: string, refs: { invoiceRef?: string; fulfilmentRef?: string; fulfilmentStatus?: OrderRecord["fulfilmentStatus"] }) {
    const patch: Record<string, unknown> = {};
    if (refs.invoiceRef !== undefined) patch.invoice_ref = refs.invoiceRef;
    if (refs.fulfilmentRef !== undefined) patch.fulfilment_ref = refs.fulfilmentRef;
    if (refs.fulfilmentStatus !== undefined) patch.fulfilment_status = refs.fulfilmentStatus;
    if (Object.keys(patch).length) check(await this.db.from("orders").update(patch).eq("id", orderId), "orderreferenties opslaan");
  }

  async claimStep(orderId: string, step: OrderStep) {
    const claimed = check(
      await this.db.rpc("claim_order_step", { p_order_id: orderId, p_step: step, p_stale_seconds: 300 }),
      `stap ${step} claimen`,
    );
    return claimed === true;
  }

  async completeStep(orderId: string, step: OrderStep, result?: string) {
    check(
      await this.db
        .from("order_steps")
        .update({ status: "done", result: result ?? null, last_error: null, updated_at: new Date().toISOString() })
        .eq("order_id", orderId)
        .eq("step", step),
      `stap ${step} afronden`,
    );
  }

  async failStep(orderId: string, step: OrderStep, error: string) {
    check(
      await this.db
        .from("order_steps")
        .update({ status: "failed", last_error: error.slice(0, 2000), updated_at: new Date().toISOString() })
        .eq("order_id", orderId)
        .eq("step", step),
      `stap ${step} als mislukt markeren`,
    );
  }

  async deductStock(orderId: string) {
    const result = check(await this.db.rpc("deduct_stock_fefo", { p_order_id: orderId }), "voorraad afboeken") as {
      alreadyDone: boolean;
      shortages: Array<{ productId: string; missing: number }>;
    };
    return result;
  }

  async redeemDiscountCode(code: string) {
    const ok = check(await this.db.rpc("redeem_discount_code", { p_code: code }), "kortingscode verzilveren");
    return ok === true;
  }

  async createSubscription(input: Omit<SubscriptionRecord, "id" | "failedPaymentCount" | "lastFailureReminderAt">) {
    const row = checkRow(
      await this.db.from("subscriptions").insert(subscriptionPatchToRow(input)).select("*").single<SubscriptionRow>(),
      "abonnement aanmaken",
    );
    return subscriptionFromRow(row);
  }

  async getSubscriptionByOriginOrder(orderId: string) {
    const row = check(
      await this.db.from("subscriptions").select("*").eq("origin_order_id", orderId).maybeSingle<SubscriptionRow>(),
      "abonnement lezen",
    );
    return row ? subscriptionFromRow(row) : null;
  }

  async getSubscriptionByMollieId(mollieSubscriptionId: string) {
    const row = check(
      await this.db
        .from("subscriptions")
        .select("*")
        .eq("mollie_subscription_id", mollieSubscriptionId)
        .maybeSingle<SubscriptionRow>(),
      "abonnement lezen",
    );
    return row ? subscriptionFromRow(row) : null;
  }

  async updateSubscription(id: string, patch: Partial<Omit<SubscriptionRecord, "id">>) {
    const row = subscriptionPatchToRow(patch);
    if (Object.keys(row).length) check(await this.db.from("subscriptions").update(row).eq("id", id), "abonnement bijwerken");
  }

  async getDangerousGoods(productIds: string[]) {
    return fetchDangerousGoods(this.db, productIds);
  }

  async recordSubscriptionPayment(input: { molliePaymentId: string; subscriptionId: string; status: string; amountCents: number }) {
    const previous = check(
      await this.db.rpc("record_subscription_payment", {
        p_mollie_payment_id: input.molliePaymentId,
        p_subscription_id: input.subscriptionId,
        p_status: input.status,
        p_amount_cents: input.amountCents,
      }),
      "abonnementsbetaling vastleggen",
    );
    return { previousStatus: (previous as string | null) ?? null };
  }
}

export async function fetchDangerousGoods(db: SupabaseClient, productIds: string[]): Promise<Record<string, string>> {
  if (!productIds.length) return {};
  const rows = check(
    await db
      .from("products")
      .select("id, dangerous_goods_note")
      .in("id", productIds)
      .eq("is_dangerous_goods", true),
    "gevaarlijke goederen lezen",
  ) as Array<{ id: string; dangerous_goods_note: string | null }>;
  return Object.fromEntries(rows.map((r) => [r.id, r.dangerous_goods_note ?? "gevaarlijke goederen"]));
}

let store: OrderStore | null = null;
export function getOrderStore(): OrderStore {
  store ??= new SupabaseOrderStore();
  return store;
}

/** Zoekt een geldige kortingscode op (actief, niet verlopen, niet op). */
export async function findDiscountCode(db: SupabaseClient, code: string) {
  const row = check(
    await db
      .from("discount_codes")
      .select("code, percent_off, amount_off_cents, active, valid_until, max_redemptions, redemptions")
      .eq("code", code.toUpperCase())
      .maybeSingle<{
        code: string;
        percent_off: number | null;
        amount_off_cents: number | null;
        active: boolean;
        valid_until: string | null;
        max_redemptions: number | null;
        redemptions: number;
      }>(),
    "kortingscode lezen",
  );
  if (!row || !row.active) return null;
  if (row.valid_until && new Date(row.valid_until) <= new Date()) return null;
  if (row.max_redemptions !== null && row.redemptions >= row.max_redemptions) return null;
  return { code: row.code, percentOff: row.percent_off !== null ? Number(row.percent_off) : null, amountOffCents: row.amount_off_cents };
}
