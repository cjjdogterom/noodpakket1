import type { SupabaseClient } from "@supabase/supabase-js";
import { subscriptionPausedEmail } from "@/emails/customer";
import type { Mailer } from "@/lib/email/send";
import type { PaymentGateway } from "@/lib/payments/gateway";
import { check } from "@/lib/supabase/server";

/** Na zoveel dagen achterstand zonder geslaagde betaling wordt het abonnement gepauzeerd. */
export const PAST_DUE_GRACE_DAYS = 14;

/**
 * Mislukte incasso's: de webhook stuurt direct een herinnering en zet het abonnement op
 * past_due. Is het na PAST_DUE_GRACE_DAYS nog niet opgelost, dan pauzeren we het
 * (Mollie-abonnement opzeggen) en mailen de klant.
 */
export async function runFailedPayments(db: SupabaseClient, gateway: PaymentGateway, mailer: Mailer, now = new Date()) {
  const cutoff = new Date(now.getTime() - PAST_DUE_GRACE_DAYS * 86_400_000).toISOString();
  const subs = check(
    await db
      .from("subscriptions")
      .select("id, mollie_customer_id, mollie_subscription_id, customers(email, first_name)")
      .eq("status", "past_due")
      .lte("last_failure_reminder_at", cutoff)
      .limit(200),
    "achterstallige abonnementen",
  ) as unknown as Array<{
    id: string;
    mollie_customer_id: string;
    mollie_subscription_id: string | null;
    customers: { email: string; first_name: string } | null;
  }>;

  let paused = 0;
  for (const sub of subs) {
    try {
      if (sub.mollie_subscription_id) await gateway.cancelSubscription(sub.mollie_customer_id, sub.mollie_subscription_id);
      check(
        await db.from("subscriptions").update({ status: "paused", paused_at: now.toISOString() }).eq("id", sub.id).eq("status", "past_due"),
        "abonnement pauzeren",
      );
      if (sub.customers) {
        await mailer({ to: sub.customers.email, ...subscriptionPausedEmail(sub.customers.first_name), idempotencyKey: `sub-paused-${sub.id}` });
      }
      paused++;
    } catch (err) {
      console.error(`[cron:mislukte-betalingen] pauzeren van ${sub.id} mislukt`, err);
    }
  }
  return { candidates: subs.length, paused };
}
