import type { SupabaseClient } from "@supabase/supabase-js";
import { expiryReminderEmail } from "@/emails/customer";
import { sendEmail, type Mailer } from "@/lib/email/send";
import { check } from "@/lib/supabase/server";
import { toIsoDate } from "@/lib/dates";

/** Hoeveel dagen vóór de houdbaarheidsdatum de klant een herinnering krijgt. */
export const EXPIRY_REMINDER_DAYS = 30;

interface MovementRow {
  id: number;
  quantity: number;
  order_id: string;
  products: { name: string } | null;
  product_batches: { expires_on: string | null } | null;
  orders: { id: string; email: string; first_name: string; customer_id: string } | null;
}

/**
 * Houdbaarheidsherinnering voor klanten ZONDER actief abonnement (abonnees krijgen
 * automatisch een vervangorder). Eén mail per order; per voorraadmutatie maar één keer.
 */
export async function runExpiryReminders(db: SupabaseClient, mailer: Mailer = sendEmail, now = new Date()) {
  const until = new Date(now.getTime() + EXPIRY_REMINDER_DAYS * 86_400_000);

  const subs = check(
    await db.from("subscriptions").select("customer_id").in("status", ["active", "past_due"]),
    "actieve abonnementen",
  ) as Array<{ customer_id: string }>;
  const subscribers = new Set(subs.map((s) => s.customer_id));

  const rows = check(
    await db
      .from("inventory_movements")
      .select(
        "id, quantity, order_id, products(name), product_batches!inner(expires_on), orders!inventory_movements_order_id_fkey!inner(id, email, first_name, customer_id)",
      )
      .eq("kind", "sale")
      .is("expiry_reminder_sent_at", null)
      .is("replaced_by_order_id", null)
      .gte("product_batches.expires_on", toIsoDate(now))
      .lte("product_batches.expires_on", toIsoDate(until))
      .limit(1000),
    "te verlopen producten",
  ) as unknown as MovementRow[];

  const byOrder = new Map<string, MovementRow[]>();
  for (const row of rows) {
    if (!row.orders || subscribers.has(row.orders.customer_id)) continue;
    byOrder.set(row.order_id, [...(byOrder.get(row.order_id) ?? []), row]);
  }

  let mailed = 0;
  for (const [orderId, movements] of byOrder) {
    const order = movements[0].orders!;
    const items = movements.map((m) => ({
      name: m.products?.name ?? "product",
      expiresOn: m.product_batches?.expires_on ?? "",
      quantity: Math.abs(m.quantity),
    }));
    try {
      await mailer({ to: order.email, ...expiryReminderEmail(order.first_name, items), idempotencyKey: `expiry-${orderId}-${movements.map((m) => m.id).join("-")}`.slice(0, 256) });
      check(
        await db
          .from("inventory_movements")
          .update({ expiry_reminder_sent_at: now.toISOString() })
          .in("id", movements.map((m) => m.id)),
        "herinnering markeren",
      );
      mailed++;
    } catch (err) {
      console.error(`[cron:houdbaarheid] herinnering voor order ${orderId} mislukt`, err);
    }
  }
  return { candidates: rows.length, mailed };
}
