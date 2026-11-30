import { createHash } from "node:crypto";
import { env } from "./env";

/**
 * Simpele in-memory rate-limit per serverless-instantie (sliding window).
 * Niet waterdicht over meerdere instanties heen; de b2b-route controleert daarom
 * ook in de database. Voor zwaardere bescherming: Vercel Firewall / Upstash.
 */
const buckets = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  }
  return true;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "onbekend";
}

/** We bewaren nooit het IP-adres zelf, alleen een gezouten hash (AVG). */
export function hashIp(ip: string): string {
  return createHash("sha256").update(`${env.leadHashSalt()}:${ip}`).digest("hex").slice(0, 32);
}
