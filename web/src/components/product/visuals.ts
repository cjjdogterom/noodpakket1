import "server-only";
import fs from "node:fs";
import path from "node:path";
import { products } from "@/data/catalog";
import type { VisualManifest } from "./VisualsProvider";

/**
 * Welke beelden er zijn, bepaald bij het bouwen (de pagina's zijn statisch).
 *
 * Vaste bestandsnamen, zodat de eigenaar zelf beelden kan neerzetten zonder code te wijzigen:
 *   public/products/<product-id>.png / .jpg / .webp  (eigen foto of beeld; voorkeur)
 *   public/products/<product-id>.svg  (tijdelijke illustratie, fallback)
 *   public/hero/pakket.png            (beeld van het hele pakket; fallback public/hero/pakket.svg)
 * Na het toevoegen of vervangen van een bestand is een nieuwe build nodig.
 */
const publicDir = path.join(process.cwd(), "public");
const exists = (rel: string) => fs.existsSync(path.join(publicDir, rel));

function pick(dir: string, name: string): string | null {
  for (const ext of ["png", "jpg", "jpeg", "webp", "svg"]) {
    const rel = `${dir}/${name}.${ext}`;
    if (exists(rel)) return `/${rel}`;
  }
  return null;
}

let cached: VisualManifest | null = null;

export function getVisualManifest(): VisualManifest {
  if (cached) return cached;
  const items: Record<string, string> = {};
  for (const p of products) {
    const src = pick("products", p.id);
    if (src) items[p.id] = src;
  }
  cached = { items, hero: pick("hero", "pakket") };
  return cached;
}
