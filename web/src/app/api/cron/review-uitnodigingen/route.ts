import { runCron } from "@/lib/cron";
import { sendEmail } from "@/lib/email/send";
import { env } from "@/lib/env";
import { runReviewInvites } from "@/lib/jobs/review-invites";
import { getServiceSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Dagelijks: review-uitnodiging 7 dagen na levering. */
export function GET(request: Request) {
  return runCron(request, "review-uitnodigingen", () => runReviewInvites(getServiceSupabase(), sendEmail, env.reviewUrl()));
}
