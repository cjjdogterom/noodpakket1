import { runCron } from "@/lib/cron";
import { getServiceSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Dagelijks: bezoekersgegevens ouder dan 13 maanden verwijderen (zoals beloofd in de privacyverklaring). */
export function GET(request: Request) {
  return runCron(request, "opruimen", async () => {
    const { data, error } = await getServiceSupabase().rpc("purge_old_page_views");
    if (error) throw new Error(error.message);
    return { verwijderd: data };
  });
}
