import { runCron } from "@/lib/cron";
import { runSubscriptionReplacements } from "@/lib/jobs/subscription-replacements";
import { getPaymentDeps } from "@/lib/payments/deps";
import { getServiceSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Dagelijks: vervangorders voor Altijd vers-abonnees waarvan de 6-maandscontrole is bereikt. */
export function GET(request: Request) {
  return runCron(request, "abonnementen", () => runSubscriptionReplacements(getServiceSupabase(), getPaymentDeps()));
}
