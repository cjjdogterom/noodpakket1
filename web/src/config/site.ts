// Merknaam is nog niet gekozen: pas hier aan, dan verandert het overal.
export const site = {
  name: "zonderstroomengas.nl",
  tagline: "Het officiële 72-uursadvies, eerlijk samengesteld.",
  // Volgorde: zelf ingesteld → productie-adres dat Vercel automatisch meegeeft → lokaal.
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  email: "info@example.com",
  currency: "EUR",
  /** Link naar de admin onderin de site (zelfde site: /admin). */
  adminUrl: process.env.NEXT_PUBLIC_ADMIN_URL ?? "/admin",
} as const;
