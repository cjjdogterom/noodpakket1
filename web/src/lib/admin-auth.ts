// Admin-login met alleen een wachtwoord (ADMIN_PASSWORD).
// Na inloggen krijgt de browser een HttpOnly-cookie met een ondertekende sessie (HMAC-SHA256).
// Gedeeld tussen middleware (edge) en server actions (node): alleen Web Crypto, geen node-API's.

export const ADMIN_COOKIE = "admin_session";
export const ADMIN_SESSION_SECONDS = 7 * 24 * 60 * 60; // 7 dagen

export function constantTimeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

/** Klopt het ingevulde wachtwoord? */
export function checkAdminPassword(given: string): boolean {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return false;
  return constantTimeEqual(given, password);
}

async function sign(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Sessietoken: "<verlooptijd>.<handtekening>". De handtekening hangt af van ADMIN_PASSWORD,
 * dus een nieuw wachtwoord maakt alle bestaande sessies ongeldig.
 */
export async function createAdminSession(now = Date.now()): Promise<string | null> {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  const expires = Math.floor(now / 1000) + ADMIN_SESSION_SECONDS;
  return `${expires}.${await sign(`noodpakket-admin:${expires}`, password)}`;
}

export async function isValidAdminSession(token: string | null | undefined, now = Date.now()): Promise<boolean> {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || !token) return false;
  const [expiresRaw, signature] = token.split(".");
  const expires = Number(expiresRaw);
  if (!Number.isInteger(expires) || !signature || expires < Math.floor(now / 1000)) return false;
  return constantTimeEqual(signature, await sign(`noodpakket-admin:${expires}`, password));
}
