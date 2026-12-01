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
import { PACKAGE_PERSONS, findPlan, findUpsell, pkg, type SubscriptionPlanId } from "@/components/catalog/lookup";
import { cleanRemovedItems } from "@/lib/package";
import type { CheckoutRequest, ExtraItem } from "@/lib/types";

/**
 * De winkelwagen kent hooguit één pakket (aantal 1, met de extra's van de kassa)
 * en eventueel het abonnement Altijd vers.
 */
export type CartLine =
  | { key: "package"; type: "package"; extraItems: ExtraItem[]; removedItems: string[] }
  | { key: "subscription"; type: "subscription"; plan: SubscriptionPlanId };

export type NewCartLine = { type: "package" } | { type: "subscription"; plan: SubscriptionPlanId };

interface CartContextValue {
  lines: CartLine[];
  /** De pakketregel, als die er is. */
  packageLine: Extract<CartLine, { type: "package" }> | undefined;
  /** Aantal stuks voor het icoontje: pakket 1, extra's per stuk, abonnement 1. */
  count: number;
  /** false tot de winkelwagen uit localStorage is geladen. */
  ready: boolean;
  add: (line: NewCartLine) => void;
  /** Zet het aantal van een extra; 0 haalt het weg. */
  setExtra: (productId: string, quantity: number) => void;
  /**
   * Onderdelen die de klant al heeft ("heb ik al"). Werkt ook als het pakket nog niet in de winkelwagen ligt:
   * dan wordt de keuze bewaard en gaat hij mee zodra het pakket wordt toegevoegd.
   */
  removedItems: string[];
  /** Onderdeel uit het pakket halen ("heb ik al") of terugzetten. */
  setRemoved: (productId: string, removed: boolean) => void;
  /** Alle weggelaten onderdelen terugzetten. */
  clearRemoved: () => void;
  remove: (key: CartLine["key"]) => void;
  clear: () => void;
  /** De regels in het formaat van CheckoutRequest["lines"]. */
  toCheckoutLines: () => CheckoutRequest["lines"];
}

const STORAGE_KEY = "np-cart-v2";
/** Keuze "heb ik al" zolang het pakket nog niet in de winkelwagen ligt. */
const REMOVED_KEY = "np-cart-removed";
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
    // Oude winkelwagens hadden een aantal personen; dat negeren we: er is één pakket.
    if (line.type === "package" && !out.some((l) => l.type === "package")) {
      out.push({
        key: "package",
        type: "package",
        extraItems: cleanExtras(line.extraItems),
        removedItems: cleanRemovedItems(pkg, line.removedItems),
      });
    } else if (line.type === "subscription" && typeof line.plan === "string" && findPlan(line.plan)) {
      if (!out.some((l) => l.type === "subscription")) {
        // Altijd vers is van de site gehaald: oude abonnementsregels negeren.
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
  const [pendingRemoved, setPendingRemoved] = useState<string[]>([]);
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
    try {
      const pending = window.localStorage.getItem(REMOVED_KEY);
      if (pending) setPendingRemoved(cleanRemovedItems(pkg, JSON.parse(pending)));
    } catch {
      removeKey(REMOVED_KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
      window.localStorage.setItem(REMOVED_KEY, JSON.stringify(pendingRemoved));
    } catch {
      // Opslaan mislukt (privévenster, vol): de winkelwagen werkt dan alleen in deze sessie.
    }
  }, [lines, pendingRemoved, ready]);

  const add = useCallback((line: NewCartLine) => {
    setLines((prev) => {
      if (line.type === "subscription") {
        return [...prev.filter((l) => l.type !== "subscription"), { key: "subscription", type: "subscription", plan: line.plan }];
      }
      if (prev.some((l) => l.type === "package")) return prev;
      return [{ key: "package", type: "package", extraItems: [], removedItems: pendingRemoved }, ...prev];
    });
  }, [pendingRemoved]);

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

  const setRemoved = useCallback((productId: string, removed: boolean) => {
    const toggle = (list: string[]) => {
      const others = list.filter((id) => id !== productId);
      return cleanRemovedItems(pkg, removed ? [...others, productId] : others);
    };
    // Altijd ook de bewaarde keuze bijwerken, zodat hij blijft als het pakket uit de winkelwagen gaat.
    setPendingRemoved(toggle);
    setLines((prev) => prev.map((l) => (l.type === "package" ? { ...l, removedItems: toggle(l.removedItems) } : l)));
  }, []);

  const clearRemoved = useCallback(() => {
    setPendingRemoved([]);
    setLines((prev) => prev.map((l) => (l.type === "package" ? { ...l, removedItems: [] } : l)));
  }, []);

  const remove = useCallback((key: CartLine["key"]) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const clear = useCallback(() => {
    // Na een geslaagde bestelling: alles leeg, ook de keuze "heb ik al".
    setLines([]);
    setPendingRemoved([]);
  }, []);

  const toCheckoutLines = useCallback((): CheckoutRequest["lines"] => {
    return lines.map((l) => {
      if (l.type === "package") {
        return {
          type: "package",
          persons: PACKAGE_PERSONS,
          ...(l.extraItems.length > 0 ? { extraItems: l.extraItems.map((e) => ({ ...e })) } : {}),
          ...(l.removedItems.length > 0 ? { removedItems: [...l.removedItems] } : {}),
        };
      }
      return { type: "subscription", plan: l.plan };
    });
  }, [lines]);

  const packageLine = useMemo(() => lines.find((l) => l.type === "package"), [lines]) as
    | Extract<CartLine, { type: "package" }>
    | undefined;

  const removedItems = packageLine ? packageLine.removedItems : pendingRemoved;

  const count = useMemo(
    () =>
      lines.reduce(
        (sum, l) => sum + 1 + (l.type === "package" ? l.extraItems.reduce((s, e) => s + e.quantity, 0) : 0),
        0,
      ),
    [lines],
  );

  const value = useMemo<CartContextValue>(
    () => ({ lines, packageLine, count, ready, add, setExtra, removedItems, setRemoved, clearRemoved, remove, clear, toCheckoutLines }),
    [lines, packageLine, count, ready, add, setExtra, removedItems, setRemoved, clearRemoved, remove, clear, toCheckoutLines],
  );

  return createElement(CartContext.Provider, { value }, children);
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart moet binnen <CartProvider> gebruikt worden.");
  return ctx;
}
