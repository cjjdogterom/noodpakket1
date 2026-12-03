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

/** Cookie die een apparaat van de eigenaar markeert: bezoeken van dit apparaat tellen niet mee. */
export const OWNER_COOKIE = "np_owner";

/** IPv6 uitschrijven tot 8 groepen van 4 tekens, zodat we een netwerk (/64) kunnen vergelijken. */
function expandIpv6(ip: string): string[] | null {
  const clean = ip.toLowerCase().split("%")[0];
  if (!clean.includes(":")) return null;
  const [head, tail = ""] = clean.split("::");
  const h = head ? head.split(":") : [];
  const t = clean.includes("::") ? (tail ? tail.split(":") : []) : [];
  const missing = 8 - h.length - t.length;
  if (missing < 0) return null;
  const groups = [...h, ...Array(clean.includes("::") ? missing : 0).fill("0"), ...t];
  if (groups.length !== 8) return null;
  return groups.map((g) => g.padStart(4, "0"));
}

/**
 * Hoort dit IP-adres bij een uitgesloten adres? Ondersteunt exacte IPv4/IPv6-adressen en IPv6-netwerken
 * als "2001:db8:1:2::/64" (het laatste deel van een IPv6-adres verandert vaak).
 */
export function isExcludedIp(ip: string, excluded: string[]): boolean {
  const target = ip.trim().toLowerCase();
  if (!target) return false;
  for (const raw of excluded) {
    const entry = raw.trim().toLowerCase();
    if (!entry) continue;
    if (entry.endsWith("/64")) {
      const net = expandIpv6(entry.slice(0, -3));
      const t = expandIpv6(target);
      if (net && t && net.slice(0, 4).join(":") === t.slice(0, 4).join(":")) return true;
    } else if (entry === target) {
      return true;
    } else {
      const a = expandIpv6(entry);
      const b = expandIpv6(target);
      if (a && b && a.join(":") === b.join(":")) return true;
    }
  }
  return false;
}
