import type { MetadataRoute } from "next";
import { site } from "@/config/site";

/** Openbare pagina's voor zoekmachines. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url.replace(/\/$/, "");
  const pages: Array<{ path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }> = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/pakket", priority: 0.9, changeFrequency: "weekly" },
    { path: "/faq", priority: 0.7, changeFrequency: "monthly" },
    { path: "/zakelijk", priority: 0.6, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.4, changeFrequency: "yearly" },
    { path: "/voorwaarden", priority: 0.2, changeFrequency: "yearly" },
    { path: "/retour", priority: 0.3, changeFrequency: "yearly" },
    { path: "/ontbinden", priority: 0.2, changeFrequency: "yearly" },
    { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
  ];
  return pages.map((p) => ({ url: `${base}${p.path}`, lastModified: new Date("2026-12-01"), changeFrequency: p.changeFrequency, priority: p.priority }));
}
