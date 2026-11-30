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
import { findAddOn, findPlan, isBundleSlug, type SubscriptionPlanId } from "@/components/catalog/lookup";
import type { BundleSlug, CheckoutRequest } from "@/lib/types";

export type CartLine =
  | { key: string; type: "bundle"; slug: BundleSlug; quantity: number; excludeProductIds: string[] }
  | { key: string; type: "addon"; id: string; quantity: number }
  | { key: string; type: "subscription"; plan: SubscriptionPlanId };

export type NewCartLine =
  | { type: "bundle"; slug: BundleSlug; quantity?: number; excludeProductIds?: string[] }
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

function keyFor(line: NewCartLine): string {
  if (line.type === "bundle") {
    const excl = [...(line.excludeProductIds ?? [])].sort().join(",");
    return `bundle:${line.slug}:${excl}`;
  }
  if (line.type === "addon") return `addon:${line.id}`;
  return "subscription";
}

function clampQty(n: number) {
  return Math.max(1, Math.min(MAX_QTY, Math.round(n)));
}

/** Alleen regels die nog bij de catalogus passen overleven het laden. */
function sanitize(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const out: CartLine[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const line = r as Record<string, unknown>;
    if (line.type === "bundle" && typeof line.slug === "string" && isBundleSlug(line.slug)) {
      const excl = Array.isArray(line.excludeProductIds)
        ? line.excludeProductIds.filter((x): x is string => typeof x === "string")
        : [];
      const next = { type: "bundle" as const, slug: line.slug, excludeProductIds: excl };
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
      if (stored) setLines(sanitize(JSON.parse(stored)));
    } catch {
      // localStorage niet beschikbaar of corrupte data: begin met een lege winkelwagen.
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
        return [...prev, { type: "bundle", slug: line.slug, excludeProductIds: [...(line.excludeProductIds ?? [])].sort(), quantity: qty, key }];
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
      if (l.type === "bundle") return { type: "bundle", slug: l.slug, quantity: l.quantity, excludeProductIds: l.excludeProductIds };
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
