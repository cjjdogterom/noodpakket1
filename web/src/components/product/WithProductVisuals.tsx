import type { ReactNode } from "react";
import { getVisualManifest } from "./visuals";
import { VisualsProvider } from "./VisualsProvider";

/** Zet de lijst met beschikbare productbeelden klaar voor alles eronder (ook client-componenten). */
export function WithProductVisuals({ children }: { children: ReactNode }) {
  return <VisualsProvider manifest={getVisualManifest()}>{children}</VisualsProvider>;
}
