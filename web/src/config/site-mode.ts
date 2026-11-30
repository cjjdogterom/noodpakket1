// Dezelfde code draait als twee aparte sites (twee Vercel-projecten):
//   SITE_MODE=shop  → alleen de webshop; /admin bestaat niet (404)
//   SITE_MODE=admin → alleen de admin; alle shop-pagina's sturen door naar /admin
//   niet gezet      → alles (lokaal ontwikkelen)
export type SiteMode = "all" | "shop" | "admin";

export function getSiteMode(): SiteMode {
  const mode = process.env.SITE_MODE;
  return mode === "shop" || mode === "admin" ? mode : "all";
}
