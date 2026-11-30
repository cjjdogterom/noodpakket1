import type { SupabaseClient } from "@supabase/supabase-js";
import { reviewInviteEmail } from "@/emails/customer";
import type { Mailer } from "@/lib/email/send";
import { check } from "@/lib/supabase/server";

export const REVIEW_DELAY_DAYS = 7;

/** Review-uitnodiging 7 dagen na levering. Zonder REVIEW_URL wordt de job overgeslagen. */
export async function runReviewInvites(db: SupabaseClient, mailer: Mailer, reviewUrl: string | undefined, now = new Date()) {
  if (!reviewUrl) return { skipped: "REVIEW_URL niet ingesteld" };
  const cutoff = new Date(now.getTime() - REVIEW_DELAY_DAYS * 86_400_000).toISOString();
  const rows = check(
    await db
      .from("shipments")
      .select("id, orders!inner(email, first_name, kind)")
      .eq("status", "delivered")
      .is("review_invite_sent_at", null)
      .lte("delivered_at", cutoff)
      .eq("orders.kind", "shop")
      .limit(200),
    "leveringen voor review",
  ) as unknown as Array<{ id: string; orders: { email: string; first_name: string } }>;

  let mailed = 0;
  for (const row of rows) {
    try {
      await mailer({ to: row.orders.email, ...reviewInviteEmail(row.orders.first_name, reviewUrl), idempotencyKey: `review-${row.id}` });
      check(await db.from("shipments").update({ review_invite_sent_at: now.toISOString() }).eq("id", row.id), "review markeren");
      mailed++;
    } catch (err) {
      console.error(`[cron:review] uitnodiging voor zending ${row.id} mislukt`, err);
    }
  }
  return { candidates: rows.length, mailed };
}
