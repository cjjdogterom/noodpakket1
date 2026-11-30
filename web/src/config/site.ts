// Merknaam is nog niet gekozen: pas hier aan, dan verandert het overal.
export const site = {
  name: "Noodpakket72",
  tagline: "Het officiële 72-uursadvies, eerlijk samengesteld.",
  // Volgorde: zelf ingesteld → productie-adres dat Vercel automatisch meegeeft → lokaal.
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  email: "info@example.com",
  currency: "EUR",
  /** Link naar de admin onderin de site. Op de losse shop-site (SITE_MODE=shop) is dat de aparte admin-site. */
  adminUrl:
    process.env.NEXT_PUBLIC_ADMIN_URL ??
    (process.env.SITE_MODE === "shop" ? "https://noodpakket-admin-chris356.vercel.app/admin" : "/admin"),
} as const;
