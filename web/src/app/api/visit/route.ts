import { cookies, headers } from "next/headers";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/admin-auth";
import { env, isConfigured } from "@/lib/env";
import { amsterdamDay, cleanCity, cleanCountry, cleanPath, cleanSource, deviceType, isBot, isExcludedIp, OWNER_COOKIE, referrerHost, visitorHash } from "@/lib/analytics/visitor";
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

    const body = (await request.json().catch(() => null)) as { path?: unknown; referrer?: unknown; source?: unknown } | null;
    const path = cleanPath(body?.path);
    if (!path) return done();

    const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "0.0.0.0";

    // Eigen bezoeken niet tellen: uitgesloten IP-adres, apparaat met de eigenaar-markering, of ingelogd in de admin.
    if (isExcludedIp(ip, env.excludedIps())) return done();
    const jar = await cookies();
    if (jar.get(OWNER_COOKIE)?.value === "1") return done();
    if (await isValidAdminSession(jar.get(ADMIN_COOKIE)?.value)) return done();
    const secret = process.env.VISIT_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || "zonderstroomengas";
    const day = amsterdamDay();
    const ownHost = h.get("host") ?? "";

    const base = { day, visitor_hash: visitorHash(secret, day, ip, ua), path, referrer_host: referrerHost(body?.referrer, ownHost) };
    // Stad/land schat Vercel uit het IP-adres; we bewaren alleen de stad, nooit het IP-adres.
    const details = {
      city: cleanCity(h.get("x-vercel-ip-city")),
      country: cleanCountry(h.get("x-vercel-ip-country")),
      device: deviceType(ua),
      source: cleanSource(body?.source),
    };
    const db = getServiceSupabase();
    let { error } = await db.from("page_views").insert({ ...base, ...details });
    // Zonder migratie 20261203000008 bestaan de extra kolommen nog niet: dan alleen de basis tellen.
    if (error && /column|schema cache/i.test(error.message)) ({ error } = await db.from("page_views").insert(base));
    if (error) throw new Error(error.message);
  } catch (err) {
    console.error("[visit] tellen mislukt", err instanceof Error ? err.message : err);
  }
  return done();
}
