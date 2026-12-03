import { createHash } from "node:crypto";

/** Datum in Nederlandse tijd, bijv. "2026-12-01". */
export function amsterdamDay(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/**
 * Anonieme bezoekerscode: hash van geheime sleutel + dag + IP + browser.
 * Verandert elke dag, is niet terug te rekenen en bevat geen IP-adres.
 */
export function visitorHash(secret: string, day: string, ip: string, userAgent: string): string {
  return createHash("sha256").update(`${secret}|${day}|${ip}|${userAgent}`).digest("hex").slice(0, 32);
}

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse|pingdom|uptime|monitor|curl|wget|python|node-fetch|axios/i;

export function isBot(userAgent: string): boolean {
  return !userAgent || BOT.test(userAgent);
}

/** Alleen echte paden van de webshop; admin en API tellen niet mee. */
export function cleanPath(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.length > 200) return null;
  const path = raw.split(/[?#]/)[0] || "/";
  if (path.startsWith("/admin") || path.startsWith("/api") || path.startsWith("/_next")) return null;
  return path;
}

/** Alleen de websitenaam van de verwijzer (bijv. "google.com"); eigen site en onzin worden null. */
export function referrerHost(raw: unknown, ownHost: string): string | null {
  if (typeof raw !== "string" || !raw) return null;
  try {
    const host = new URL(raw).hostname.replace(/^www\./, "").toLowerCase();
    if (!host || host === ownHost.replace(/^www\./, "")) return null;
    return host.slice(0, 100);
  } catch {
    return null;
  }
}

/** Soort apparaat uit de browserinformatie. */
export function deviceType(userAgent: string): "mobiel" | "tablet" | "computer" {
  if (/ipad|tablet|kindle|silk|playbook|(android(?!.*mobile))/i.test(userAgent)) return "tablet";
  if (/mobi|iphone|ipod|android|windows phone|blackberry|opera mini/i.test(userAgent)) return "mobiel";
  return "computer";
}

/** Bron-label uit de link: ?bron=flyer, ?ref=… of utm_source=…; kleine letters, alleen a-z, 0-9, - en _. */
export function cleanSource(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const v = raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
  return v || null;
}

/** Stad uit de Vercel-header (URL-gecodeerd, bijv. "Den%20Haag"). */
export function cleanCity(raw: string | null): string | null {
  if (!raw) return null;
  try {
    return decodeURIComponent(raw).slice(0, 80) || null;
  } catch {
    return raw.slice(0, 80);
  }
}

export function cleanCountry(raw: string | null): string | null {
  return raw && /^[A-Z]{2}$/.test(raw) ? raw : null;
}
