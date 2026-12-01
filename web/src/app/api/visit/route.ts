import { headers } from "next/headers";
import { isConfigured } from "@/lib/env";
import { amsterdamDay, cleanPath, isBot, referrerHost, visitorHash } from "@/lib/analytics/visitor";
import { getServiceSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Telt één paginaweergave, zonder cookies en zonder IP-adres op te slaan.
 * Antwoordt altijd 204: tellen mag de site nooit hinderen.
 */
export async function POST(request: Request) {
  const done = () => new Response(null, { status: 204 });
  try {
    if (!isConfigured("supabase")) return done();
    const h = await headers();
    const ua = h.get("user-agent") ?? "";
    if (isBot(ua)) return done();

    const body = (await request.json().catch(() => null)) as { path?: unknown; referrer?: unknown } | null;
    const path = cleanPath(body?.path);
    if (!path) return done();

    const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "0.0.0.0";
    const secret = process.env.VISIT_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || "zonderstroomengas";
    const day = amsterdamDay();
    const ownHost = h.get("host") ?? "";

    const { error } = await getServiceSupabase()
      .from("page_views")
      .insert({ day, visitor_hash: visitorHash(secret, day, ip, ua), path, referrer_host: referrerHost(body?.referrer, ownHost) });
    if (error) throw new Error(error.message);
  } catch (err) {
    console.error("[visit] tellen mislukt", err instanceof Error ? err.message : err);
  }
  return done();
}
