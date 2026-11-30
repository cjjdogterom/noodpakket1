// Gedeeld tussen middleware (edge) en server actions (node): geen node-API's gebruiken.

function constantTimeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

/** Controleert een `Authorization: Basic ...`-header tegen ADMIN_USER/ADMIN_PASSWORD. */
export function isValidAdminAuth(header: string | null | undefined): boolean {
  const password = process.env.ADMIN_PASSWORD;
  const user = process.env.ADMIN_USER || "admin";
  if (!password || !header?.startsWith("Basic ")) return false;
  try {
    const decoded = atob(header.slice(6));
    const idx = decoded.indexOf(":");
    if (idx <= 0) return false;
    // Beide vergelijkingen altijd uitvoeren (geen kortsluiting op de gebruikersnaam).
    const userOk = constantTimeEqual(decoded.slice(0, idx), user);
    const passwordOk = constantTimeEqual(decoded.slice(idx + 1), password);
    return userOk && passwordOk;
  } catch {
    return false;
  }
}
