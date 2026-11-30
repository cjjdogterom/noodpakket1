// Pure rekenlogica voor de bestellijst (zonder server-only, zodat de admin-calculator hem client-side kan gebruiken).
import type { PackageDef } from "@/lib/types";
import { packageItems } from "@/lib/package";
import type { SourcingOption, Supplier } from "./sourcing";

export interface OrderLine {
  supplierId: string;
  productId: string;
  component: string;
  article: string;
  url: string;
  unitsNeeded: number;
  packs: number;
  unitsOrdered: number;
  packSize: number;
  moq: number;
  costCents: number;
  confidence: SourcingOption["confidence"];
  note?: string;
}

export interface SupplierOrder {
  supplier: Supplier;
  lines: OrderLine[];
  totalCents: number;
}

export interface OrderListResult {
  productQty: Record<string, number>;
  orders: SupplierOrder[];
  missing: Array<{ productId: string; quantity: number }>;
  totalCents: number;
}

/** Een regel in het inkoopplan: N pakketten voor X personen. */
export interface PlanRow {
  persons: number;
  count: number;
}

/** Totale aantallen per product voor een inkoopplan, plus verwachte extra's (upsells). */
export function productQuantities(pkg: PackageDef, plan: PlanRow[], extras: Record<string, number> = {}): Record<string, number> {
  const qty: Record<string, number> = {};
  for (const row of plan) {
    const n = Math.max(0, Math.floor(row.count));
    if (!n) continue;
    for (const it of packageItems(pkg, row.persons)) qty[it.productId] = (qty[it.productId] ?? 0) + it.quantity * n;
  }
  for (const [id, q] of Object.entries(extras)) if (q > 0) qty[id] = (qty[id] ?? 0) + Math.floor(q);
  return qty;
}

export function buildOrderList(
  pkg: PackageDef,
  plan: PlanRow[],
  extras: Record<string, number>,
  sourcing: SourcingOption[],
  suppliers: Supplier[],
): OrderListResult {
  const productQty = productQuantities(pkg, plan, extras);
  const chosen = sourcing.filter((s) => s.chosen);
  const bySupplier = new Map<string, OrderLine[]>();
  const covered = new Set<string>();

  for (const opt of chosen) {
    const need = productQty[opt.productId];
    if (!need) continue;
    covered.add(opt.productId);
    const unitsNeeded = need * opt.perProduct;
    const packs = Math.ceil(Math.max(unitsNeeded, opt.moq) / opt.packSize);
    const line: OrderLine = {
      supplierId: opt.supplierId,
      productId: opt.productId,
      component: opt.component,
      article: opt.article,
      url: opt.url,
      unitsNeeded,
      packs,
      unitsOrdered: packs * opt.packSize,
      packSize: opt.packSize,
      moq: opt.moq,
      costCents: packs * opt.packPriceCents,
      confidence: opt.confidence,
      note: opt.note,
    };
    bySupplier.set(opt.supplierId, [...(bySupplier.get(opt.supplierId) ?? []), line]);
  }

  const orders: SupplierOrder[] = [];
  for (const [supplierId, lines] of bySupplier) {
    const supplier = suppliers.find((s) => s.id === supplierId);
    if (!supplier) continue;
    orders.push({ supplier, lines, totalCents: lines.reduce((a, l) => a + l.costCents, 0) });
  }
  orders.sort((a, b) => b.totalCents - a.totalCents);

  const missing = Object.entries(productQty)
    .filter(([id]) => !covered.has(id))
    .map(([productId, quantity]) => ({ productId, quantity }));

  return { productQty, orders, missing, totalCents: orders.reduce((a, o) => a + o.totalCents, 0) };
}

export function orderListToCsv(result: OrderListResult): string {
  const rows = [["Leverancier", "Onderdeel", "Artikel", "Nodig", "Verpakkingen", "Besteld (st.)", "Kosten excl. btw", "Link"]];
  for (const o of result.orders)
    for (const l of o.lines)
      rows.push([o.supplier.name, l.component, l.article, String(l.unitsNeeded), String(l.packs), String(l.unitsOrdered), (l.costCents / 100).toFixed(2).replace(".", ","), l.url]);
  return rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(";")).join("\n");
}
