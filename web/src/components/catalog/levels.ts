import { BedDouble, CookingPot, Flashlight, Hourglass, type LucideIcon } from "lucide-react";
import type { BundleSlug } from "@/lib/types";

/**
 * Het verhaal per niveau (presentatie). De inhoud en prijzen komen altijd uit de catalogus;
 * dit is alleen het kopje dat zegt waar een niveau om draait.
 */
export const levelTheme: Record<BundleSlug, { theme: string; icon: LucideIcon; question: string }> = {
  basis: { theme: "Zonder stroom", icon: Flashlight, question: "Licht, water, eten en bereikbaar blijven als de stroom uitvalt." },
  lite: { theme: "Koken zonder gas", icon: CookingPot, question: "Warm eten en heet water als ook je fornuis het niet doet." },
  pro: { theme: "Langer volhouden", icon: Hourglass, question: "Meer warmte, licht en opladen als de storing langer duurt." },
  max: { theme: "Ruim voorbereid", icon: BedDouble, question: "Warm slapen zonder verwarming, extra eten en water, en een blusdeken." },
};
