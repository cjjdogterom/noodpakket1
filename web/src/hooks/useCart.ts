"use client";

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { findPlan, findUpsell, pkg, type SubscriptionPlanId } from "@/components/catalog/lookup";
import { clampPersons } from "@/lib/package";
import type { CheckoutRequest, ExtraItem } from "@/lib/types";

/**
 * De winkelwagen kent één pakketregel (met het aantal personen en de extra's van de kassa)
 * en eventueel het abonnement Altijd vers.
 */
export type CartLine =
  | { key: "package"; type: "package"; persons: number; extraItems: ExtraItem[] }
  | { key: "subscription"; type: "subscription"; plan: SubscriptionPlanId };

export type NewCartLine = { type: "package"; persons: number } | { type: "subscription"; plan: SubscriptionPlanId };

interface CartContextValue {
  lines: CartLine[];
  /** De pakketregel, als die er is. */
  packageLine: Extract<CartLine, { type: "package" }> | undefined;
  /** Aantal stuks voor het icoontje: pakket 1, extra's per stuk, abonnement 1. */
  count: number;
  /** false tot de winkelwagen uit localStorage is geladen. */
  ready: boolean;
  add: (line: NewCartLine) => void;
  setPersons: (persons: number) => void;
  /** Zet het aantal van een extra; 0 haalt het weg. */
  setExtra: (productId: string, quantity: number) => void;
  remove: (key: CartLine["key"]) => void;
  clear: () => void;
  /** De regels in het formaat van CheckoutRequest["lines"]. */
  toCheckoutLines: () => CheckoutRequest["lines"];
}

const STORAGE_KEY = "np-cart-v2";
/** Winkelwagens van vóór de opzet met één pakket (bundles, add-ons): weggooien. */
const LEGACY_KEYS = ["np-cart-v1"];
export const MAX_EXTRA_QTY = 50;

const CartContext = createContext<CartContextValue | null>(null);

function clampExtra(n: number) {
  return Math.max(0, Math.min(MAX_EXTRA_QTY, Math.round(Number(n) || 0)));
}

/** Alleen extra's die de eigenaar als upsell aanbiedt, 1–50 stuks, in de volgorde van de admin. */
function cleanExtras(raw: unknown): ExtraItem[] {
  if (!Array.isArray(raw)) return [];
  const qty = new Map<string, number>();
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const { productId, quantity } = r as Record<string, unknown>;
    if (typeof productId !== "string" || !findUpsell(productId)) continue;
    qty.set(productId, clampExtra((qty.get(productId) ?? 0) + Number(quantity)));
  }
  return pkg.upsells.flatMap((u) => {
    const q = qty.get(u.productId) ?? 0;
    return q > 0 ? [{ productId: u.productId, quantity: q }] : [];
  });
}

/**
 * Laadt een opgeslagen winkelwagen. Klopt er iets niet aan het formaat (bijvoorbeeld een
 * oude regel met een "bundle"), dan beginnen we leeg: halve bestellingen zijn verwarrender dan geen.
 */
function sanitize(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const out: CartLine[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") return [];
    const line = r as Record<string, unknown>;
    if (line.type === "package" && typeof line.persons === "number" && !out.some((l) => l.type === "package")) {
      out.push({ key: "package", type: "package", persons: clampPersons(pkg, line.persons), extraItems: cleanExtras(line.extraItems) });
    } else if (line.type === "subscription" && typeof line.plan === "string" && findPlan(line.plan)) {
      if (!out.some((l) => l.type === "subscription")) {
        out.push({ key: "subscription", type: "subscription", plan: line.plan as SubscriptionPlanId });
      }
    } else {
      return [];
    }
  }
  return out;
}

function removeKey(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // verwijderen lukt niet (privévenster): niets aan te doen
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    LEGACY_KEYS.forEach(removeKey);
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const clean = sanitize(JSON.parse(stored));
        setLines(clean);
        if (clean.length === 0) removeKey(STORAGE_KEY);
      }
    } catch {
      // localStorage niet beschikbaar of corrupte data: begin met een lege winkelwagen.
      removeKey(STORAGE_KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Opslaan mislukt (privévenster, vol): de winkelwagen werkt dan alleen in deze sessie.
    }
  }, [lines, ready]);

  const add = useCallback((line: NewCartLine) => {
    setLines((prev) => {
      if (line.type === "subscription") {
        return [...prev.filter((l) => l.type !== "subscription"), { key: "subscription", type: "subscription", plan: line.plan }];
      }
      const persons = clampPersons(pkg, line.persons);
      const existing = prev.find((l) => l.type === "package");
      if (existing) return prev.map((l) => (l.type === "package" ? { ...l, persons } : l));
      return [{ key: "package", type: "package", persons, extraItems: [] }, ...prev];
    });
  }, []);

  const setPersons = useCallback((persons: number) => {
    setLines((prev) => prev.map((l) => (l.type === "package" ? { ...l, persons: clampPersons(pkg, persons) } : l)));
  }, []);

  const setExtra = useCallback((productId: string, quantity: number) => {
    setLines((prev) =>
      prev.map((l) => {
        if (l.type !== "package") return l;
        const others = l.extraItems.filter((e) => e.productId !== productId);
        const q = clampExtra(quantity);
        return { ...l, extraItems: cleanExtras(q > 0 ? [...others, { productId, quantity: q }] : others) };
      }),
    );
  }, []);

  const remove = useCallback((key: CartLine["key"]) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const toCheckoutLines = useCallback((): CheckoutRequest["lines"] => {
    return lines.map((l) => {
      if (l.type === "package") {
        return {
          type: "package",
          persons: l.persons,
          ...(l.extraItems.length > 0 ? { extraItems: l.extraItems.map((e) => ({ ...e })) } : {}),
        };
      }
      return { type: "subscription", plan: l.plan };
    });
  }, [lines]);

  const packageLine = useMemo(() => lines.find((l) => l.type === "package"), [lines]) as
    | Extract<CartLine, { type: "package" }>
    | undefined;

  const count = useMemo(
    () =>
      lines.reduce(
        (sum, l) => sum + 1 + (l.type === "package" ? l.extraItems.reduce((s, e) => s + e.quantity, 0) : 0),
        0,
      ),
    [lines],
  );

  const value = useMemo<CartContextValue>(
    () => ({ lines, packageLine, count, ready, add, setPersons, setExtra, remove, clear, toCheckoutLines }),
    [lines, packageLine, count, ready, add, setPersons, setExtra, remove, clear, toCheckoutLines],
  );

  return createElement(CartContext.Provider, { value }, children);
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart moet binnen <CartProvider> gebruikt worden.");
  return ctx;
}
