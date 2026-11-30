import {
  Dices,
  BatteryCharging,
  BriefcaseMedical,
  CookingPot,
  Droplets,
  FileText,
  Flashlight,
  Package,
  Radio,
  Thermometer,
  Toilet,
  Wheat,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { ProductCategory } from "@/lib/types";

export const categoryMeta: Record<ProductCategory, { label: string; icon: LucideIcon; order: number }> = {
  water: { label: "Water", icon: Droplets, order: 1 },
  voedsel: { label: "Eten", icon: Wheat, order: 2 },
  licht: { label: "Licht", icon: Flashlight, order: 3 },
  communicatie: { label: "Informatie", icon: Radio, order: 4 },
  stroom: { label: "Stroom", icon: BatteryCharging, order: 5 },
  warmte: { label: "Warmte", icon: Thermometer, order: 6 },
  koken: { label: "Koken & veiligheid", icon: CookingPot, order: 7 },
  ehbo: { label: "EHBO", icon: BriefcaseMedical, order: 8 },
  hygiene: { label: "Hygiëne & toilet", icon: Toilet, order: 9 },
  gereedschap: { label: "Gereedschap", icon: Wrench, order: 10 },
  documenten: { label: "Papieren & geld", icon: FileText, order: 11 },
  verpakking: { label: "Verpakking", icon: Package, order: 12 },
  vermaak: { label: "Vermaak & gezelligheid", icon: Dices, order: 3 },
};
