import { runCron } from "@/lib/cron";
import { runStockAlerts } from "@/lib/jobs/stock-alerts";
import { getServiceSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Dagelijks: inkoopvoorstel bij voorraad onder minimum (er wordt nooit automatisch besteld). */
export function GET(request: Request) {
  return runCron(request, "voorraad", () => runStockAlerts(getServiceSupabase()));
}
