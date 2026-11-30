"use client";

import { createContext, useContext, type ReactNode } from "react";

export interface VisualManifest {
  /** product-id → pad naar het beeld (png of svg). */
  items: Record<string, string>;
  /** Beeld van het hele pakket, of null. */
  hero: string | null;
}

/** Zonder provider: de tijdelijke illustraties op de vaste plek. */
const fallback: VisualManifest = { items: {}, hero: "/hero/pakket.svg" };

const VisualsContext = createContext<VisualManifest | null>(null);

export function VisualsProvider({ manifest, children }: { manifest: VisualManifest; children: ReactNode }) {
  return <VisualsContext.Provider value={manifest}>{children}</VisualsContext.Provider>;
}

export function useVisuals(): VisualManifest {
  return useContext(VisualsContext) ?? fallback;
}
