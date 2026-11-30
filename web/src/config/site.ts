// Merknaam is nog niet gekozen: pas hier aan, dan verandert het overal.
export const site = {
  name: "Noodpakket72",
  tagline: "Het officiële 72-uursadvies, eerlijk samengesteld.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  email: "info@example.com",
  currency: "EUR",
} as const;
