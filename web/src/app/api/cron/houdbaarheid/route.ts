import { runCron } from "@/lib/cron";
import { runExpiryReminders } from "@/lib/jobs/expiry-reminders";
import { getServiceSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Dagelijks: houdbaarheidsherinnering 30 dagen vóór de THT (klanten zonder abonnement). */
export function GET(request: Request) {
  return runCron(request, "houdbaarheid", () => runExpiryReminders(getServiceSupabase()));
}
