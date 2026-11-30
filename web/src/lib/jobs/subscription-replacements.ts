import type { SupabaseClient } from "@supabase/supabase-js";
import { addMonths } from "@/lib/dates";
import { check } from "@/lib/supabase/server";
import { runPostPaymentSteps, REPLACEMENT_INTERVAL_MONTHS, type PaymentDeps } from "@/lib/payments/post-payment";
import { EXPIRY_REMINDER_DAYS } from "./expiry-reminders";

interface SubRow {
  id: string;
  customer_id: string;
  origin_order_id: string;
  next_replacement_at: string;
}

interface MovementRow {
  id: number;
  product_id: string;
  quantity: number;
  products: { name: string } | null;
  product_batches: { expires_on: string | null } | null;
}

/**
 * "Altijd vers": elke 6 maanden per actief abonnement een gratis vervangorder met alle
 * eerder geleverde producten die vóór de volgende controle (+30 dagen marge) verlopen.
 */
export async function runSubscriptionReplacements(db: SupabaseClient, deps: PaymentDeps, now = new Date()) {
  const subs = check(
    await db
      .from("subscriptions")
      .select("id, customer_id, origin_order_id, next_replacement_at")
      .eq("status", "active")
      .lte("next_replacement_at", now.toISOString())
      .limit(200),
    "abonnementen voor vervanging",
  ) as SubRow[];

  const results: Array<{ subscriptionId: string; replacementOrderId: string | null; items: number; failedSteps?: string[] }> = [];

  for (const sub of subs) {
    const nextCheck = addMonths(new Date(now), REPLACEMENT_INTERVAL_MONTHS);
    const horizon = new Date(nextCheck.getTime() + EXPIRY_REMINDER_DAYS * 86_400_000);

    const orders = check(
      await db.from("orders").select("id").or(`id.eq.${sub.origin_order_id},subscription_id.eq.${sub.id}`).eq("payment_status", "paid"),
      "orders van abonnement",
    ) as Array<{ id: string }>;

    const movements = check(
      await db
        .from("inventory_movements")
        .select("id, product_id, quantity, products(name), product_batches!inner(expires_on)")
        .in("order_id", orders.map((o) => o.id))
        .eq("kind", "sale")
        .is("replaced_by_order_id", null)
        .lte("product_batches.expires_on", horizon.toISOString().slice(0, 10)),
      "te vervangen producten",
    ) as unknown as MovementRow[];

    if (!movements.length) {
      check(await db.from("subscriptions").update({ next_replacement_at: nextCheck.toISOString() }).eq("id", sub.id), "volgende controle");
      results.push({ subscriptionId: sub.id, replacementOrderId: null, items: 0 });
      continue;
    }

    const origin = await deps.store.getOrder(sub.origin_order_id);
    if (!origin) continue;

    const perProduct = new Map<string, { name: string; quantity: number }>();
    for (const m of movements) {
      const cur = perProduct.get(m.product_id) ?? { name: m.products?.name ?? m.product_id, quantity: 0 };
      cur.quantity += Math.abs(m.quantity);
      perProduct.set(m.product_id, cur);
    }

    const replacement = await deps.store.createOrder({
      kind: "replacement",
      customerId: sub.customer_id,
      paymentStatus: "paid",
      paidAt: now.toISOString(),
      subtotalCents: 0,
      discountCents: 0,
      shippingCents: 0,
      totalCents: 0,
      vat9Cents: 0,
      vat21Cents: 0,
      discountCode: null,
      email: origin.email,
      firstName: origin.firstName,
      lastName: origin.lastName,
      phone: origin.phone,
      street: origin.street,
      houseNumber: origin.houseNumber,
      postalCode: origin.postalCode,
      city: origin.city,
      country: origin.country,
      mollieCustomerId: origin.mollieCustomerId,
      subscriptionPlanId: null,
      subscriptionId: sub.id,
      items: [...perProduct.entries()].map(([productId, v]) => ({
        lineType: "product" as const,
        refId: productId,
        name: v.name,
        quantity: v.quantity,
        unitPriceCents: 0,
        totalCents: 0,
        gross9Cents: 0,
        gross21Cents: 0,
        vatCents: 0,
        excludedProductIds: [],
        components: [{ productId, quantity: v.quantity }],
      })),
    });

    // Eerst markeren en de volgende datum zetten, zodat een herhaalde run geen dubbele order maakt.
    check(
      await db.from("inventory_movements").update({ replaced_by_order_id: replacement.id }).in("id", movements.map((m) => m.id)),
      "vervangen producten markeren",
    );
    check(await db.from("subscriptions").update({ next_replacement_at: nextCheck.toISOString() }).eq("id", sub.id), "volgende controle");

    const post = await runPostPaymentSteps(replacement, deps);
    results.push({ subscriptionId: sub.id, replacementOrderId: replacement.id, items: perProduct.size, failedSteps: post.failed });
  }
  return { processed: subs.length, results };
}
