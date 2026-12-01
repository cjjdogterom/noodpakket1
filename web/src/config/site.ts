// Merknaam en bedrijfsgegevens: pas hier aan, dan verandert het overal (ook in voorwaarden, privacy en contact).
export const site = {
  name: "zonderstroomengas.nl",
  tagline: "Het officiële 72-uursadvies, eerlijk samengesteld.",
  // Volgorde: zelf ingesteld → productie-adres dat Vercel automatisch meegeeft → lokaal.
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  email: "info@zonderstroomengas.nl",
  currency: "EUR",
  /** Link naar de admin onderin de site (zelfde site: /admin). */
  adminUrl: process.env.NEXT_PUBLIC_ADMIN_URL ?? "/admin",
  /**
   * Extra's (upsells) tonen op de site en bij de kassa. Staat tijdelijk uit; de extra's zelf blijven bewaard
   * in het pakket (admin → Pakket). Zet op true om ze weer te laten zien.
   */
  showUpsells: false,
  /** Gratis verzending in NL en BE (de verzendkosten staan op 0 in src/lib/pricing/quote.ts). */
  freeShipping: true,
} as const;

/**
 * Bedrijfsgegevens voor voorwaarden, privacy, retour en contact.
 * Laat een veld leeg ("") als je het nog niet weet: de site toont dan "[invullen]".
 */
export const company = {
  legalName: "", // naam zoals bij de KvK ingeschreven, bijv. "zonderstroomengas.nl" of je eenmanszaak
  kvk: "",
  vat: "", // btw-identificatienummer, bijv. NL001234567B01
  street: "",
  postalCode: "",
  city: "",
  country: "Nederland",
  phone: "",
  email: "info@zonderstroomengas.nl",
};

export const companyComplete = Boolean(company.legalName && company.kvk && company.vat && company.street && company.postalCode && company.city);
