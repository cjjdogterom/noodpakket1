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
import { findAddOn, findBundle, findPlan, isBundleSlug, type SubscriptionPlanId } from "@/components/catalog/lookup";
import { excludableIds, sanitizeExtras, withoutConflicts } from "@/components/configurator/price";
import type { BundleSlug, CheckoutRequest, ExtraItem } from "@/lib/types";

export type CartLine =
  | {
      key: string;
      type: "bundle";
      slug: BundleSlug;
      quantity: number;
      /** Weggevinkt ("heb ik al"). */
      excludeProductIds: string[];
      /** Zelf toegevoegde producten per pakket, tegen de losse prijs. */
      extraItems: ExtraItem[];
    }
  | { key: string; type: "addon"; id: string; quantity: number }
  | { key: string; type: "subscription"; plan: SubscriptionPlanId };

export type NewCartLine =
  | { type: "bundle"; slug: BundleSlug; quantity?: number; excludeProductIds?: string[]; extraItems?: ExtraItem[] }
  | { type: "addon"; id: string; quantity?: number }
  | { type: "subscription"; plan: SubscriptionPlanId };

interface CartContextValue {
  lines: CartLine[];
  /** Aantal stuks (pakketten + add-ons), abonnement telt als 1. */
  count: number;
  /** false tot de winkelwagen uit localStorage is geladen. */
  ready: boolean;
  add: (line: NewCartLine) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  /** De regels in het formaat van CheckoutRequest["lines"]. */
  toCheckoutLines: () => CheckoutRequest["lines"];
}

const STORAGE_KEY = "np-cart-v1";
const MAX_QTY = 20;

const CartContext = createContext<CartContextValue | null>(null);

/** Opgeschoonde inhoud van een pakketregel: geldige extra's, geen conflicten, gesorteerd. */
function normalizeBundle(slug: BundleSlug, excludeProductIds: readonly string[] = [], extraItems: readonly ExtraItem[] = []) {
  const bundle = findBundle(slug);
  const allowed = new Set(bundle ? excludableIds(bundle) : []);
  const extras = sanitizeExtras(extraItems).sort((a, b) => a.productId.localeCompare(b.productId));
  const excl = withoutConflicts(excludeProductIds, extras)
    .filter((id) => allowed.has(id))
    .sort();
  return { excludeProductIds: excl, extraItems: extras };
}

function keyFor(line: NewCartLine): string {
  if (line.type === "bundle") {
    const { excludeProductIds, extraItems } = normalizeBundle(line.slug, line.excludeProductIds, line.extraItems);
    const extra = extraItems.map((e) => `${e.productId}:${e.quantity}`).join(",");
    return `bundle:${line.slug}:${excludeProductIds.join(",")}:${extra}`;
  }
  if (line.type === "addon") return `addon:${line.id}`;
  return "subscription";
}

function clampQty(n: number) {
  return Math.max(1, Math.min(MAX_QTY, Math.round(n)));
}

/**
 * Alleen regels die nog bij de catalogus passen overleven het laden. Staat er een pakket
 * met een onbekende slug in (uit een eerder assortiment), dan is de hele
 * winkelwagen verouderd en beginnen we leeg: halve bestellingen zijn verwarrender dan geen.
 */
function sanitize(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const out: CartLine[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const line = r as Record<string, unknown>;
    if (line.type === "bundle") {
      if (typeof line.slug !== "string" || !isBundleSlug(line.slug)) return [];
      const excl = Array.isArray(line.excludeProductIds)
        ? line.excludeProductIds.filter((x): x is string => typeof x === "string")
        : [];
      const extras = Array.isArray(line.extraItems)
        ? line.extraItems.filter((x): x is ExtraItem => !!x && typeof x === "object")
        : [];
      const next = { type: "bundle" as const, slug: line.slug, ...normalizeBundle(line.slug, excl, extras) };
      out.push({ ...next, key: keyFor(next), quantity: clampQty(Number(line.quantity) || 1) });
    } else if (line.type === "addon" && typeof line.id === "string" && findAddOn(line.id)) {
      out.push({ type: "addon", id: line.id, key: keyFor({ type: "addon", id: line.id }), quantity: clampQty(Number(line.quantity) || 1) });
    } else if (line.type === "subscription" && typeof line.plan === "string" && findPlan(line.plan)) {
      out.push({ type: "subscription", plan: line.plan as SubscriptionPlanId, key: "subscription" });
    }
  }
  return out;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const clean = sanitize(JSON.parse(stored));
        setLines(clean);
        if (clean.length === 0) window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // localStorage niet beschikbaar of corrupte data: begin met een lege winkelwagen.
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ook verwijderen lukt niet: dan alleen in het geheugen leeg
      }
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
      const key = keyFor(line);
      if (line.type === "subscription") {
        return [...prev.filter((l) => l.type !== "subscription"), { type: "subscription", plan: line.plan, key }];
      }
      const qty = clampQty(line.quantity ?? 1);
      const existing = prev.find((l) => l.key === key);
      if (existing && existing.type !== "subscription") {
        return prev.map((l) => (l.key === key && l.type !== "subscription" ? { ...l, quantity: clampQty(l.quantity + qty) } : l));
      }
      if (line.type === "bundle") {
        return [...prev, { type: "bundle", slug: line.slug, ...normalizeBundle(line.slug, line.excludeProductIds, line.extraItems), quantity: qty, key }];
      }
      return [...prev, { type: "addon", id: line.id, quantity: qty, key }];
    });
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setLines((prev) =>
      prev.map((l) => (l.key === key && l.type !== "subscription" ? { ...l, quantity: clampQty(quantity) } : l)),
    );
  }, []);

  const remove = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const toCheckoutLines = useCallback((): CheckoutRequest["lines"] => {
    return lines.map((l) => {
      if (l.type === "bundle") {
        return {
          type: "bundle",
          slug: l.slug,
          quantity: l.quantity,
          excludeProductIds: l.excludeProductIds,
          ...(l.extraItems.length > 0 ? { extraItems: l.extraItems } : {}),
        };
      }
      if (l.type === "addon") return { type: "addon", id: l.id, quantity: l.quantity };
      return { type: "subscription", plan: l.plan };
    });
  }, [lines]);

  const count = useMemo(
    () => lines.reduce((sum, l) => sum + (l.type === "subscription" ? 1 : l.quantity), 0),
    [lines],
  );

  const value = useMemo<CartContextValue>(
    () => ({ lines, count, ready, add, setQuantity, remove, clear, toCheckoutLines }),
    [lines, count, ready, add, setQuantity, remove, clear, toCheckoutLines],
  );

  return createElement(CartContext.Provider, { value }, children);
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart moet binnen <CartProvider> gebruikt worden.");
  return ctx;
}
