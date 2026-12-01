"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ExternalLink, Package, ShoppingBasket } from "lucide-react";

/** Eén inkoopartikel voor een onderdeel van het pakket. */
export interface ShoppingRow {
  productId: string;
  productName: string;
  component: string;
  /** Stuks van dit artikel per 1 pakket (aantal in pakket × perProduct). */
  perPackage: number;
  /** Stuks van dit artikel per 1 catalogusproduct (voor orders met weggelaten/extra onderdelen). */
  perProduct: number;
  supplierId: string;
  supplierName: string;
  supplierUrl: string;
  article: string;
  url: string;
  packSize: number;
  packPriceCents: number; // excl. btw
  moq: number;
  leadTimeWorkdays: number | null;
  confidence: string;
  note: string | null;
}

export interface OpenOrders {
  /** Aantal betaalde orders dat nog ingepakt moet worden. */
  count: number;
  /** Stuks per catalogusproduct over al die orders (weggelaten onderdelen tellen niet mee). */
  units: Record<string, number>;
  /** false als de database niet bereikbaar is. */
  available: boolean;
}

const euro = (cents: number) => new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(cents / 100);

export function ShoppingList({
  rows,
  missing,
  openOrders,
}: {
  rows: ShoppingRow[];
  /** Pakketonderdelen zonder gekozen inkoopbron. */
  missing: string[];
  openOrders: OpenOrders;
}) {
  const [useOrders, setUseOrders] = useState(openOrders.available && openOrders.count > 0);
  const [extra, setExtra] = useState(openOrders.available && openOrders.count > 0 ? 0 : 10);

  const computed = useMemo(() => {
    const lines = rows.map((r) => {
      const fromOrders = useOrders ? (openOrders.units[r.productId] ?? 0) * r.perProduct : 0;
      const need = fromOrders + extra * r.perPackage;
      const packs = need > 0 ? Math.max(Math.ceil(need / r.packSize), Math.ceil(r.moq / r.packSize)) : 0;
      return { ...r, need, packs, units: packs * r.packSize, cost: packs * r.packPriceCents };
    });
    const bySupplier = new Map<string, typeof lines>();
    for (const l of lines) bySupplier.set(l.supplierId, [...(bySupplier.get(l.supplierId) ?? []), l]);
    // Action eerst (ophalen in de winkel), daarna op naam.
    const groups = [...bySupplier.entries()].sort(([a, la], [b, lb]) =>
      a === "action" ? -1 : b === "action" ? 1 : la[0].supplierName.localeCompare(lb[0].supplierName),
    );
    const total = lines.reduce((s, l) => s + l.cost, 0);
    const perPackage = rows.reduce((s, r) => s + (r.packPriceCents / r.packSize) * r.perPackage, 0);
    return { groups, total, perPackage };
  }, [rows, openOrders, useOrders, extra]);

  const packages = (useOrders ? openOrders.count : 0) + extra;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 rounded-xl border border-line bg-surface p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className={`flex items-start gap-3 text-sm ${openOrders.available ? "" : "opacity-50"}`}>
          <input
            type="checkbox"
            className="mt-1"
            checked={useOrders}
            disabled={!openOrders.available}
            onChange={(e) => setUseOrders(e.target.checked)}
          />
          <span>
            <span className="flex items-center gap-1.5 font-semibold">
              <Package className="size-4" aria-hidden /> Openstaande orders meetellen
            </span>
            <span className="text-muted">
              {openOrders.available
                ? `${openOrders.count} betaalde ${openOrders.count === 1 ? "order wacht" : "orders wachten"} op inpakken. Weggelaten onderdelen tellen niet mee.`
                : "Database niet bereikbaar."}
            </span>
          </span>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-semibold">Extra pakketten op voorraad</span>
          <input
            type="number"
            min={0}
            max={1000}
            value={extra}
            onChange={(e) => setExtra(Math.max(0, Math.min(1000, Math.floor(Number(e.target.value)) || 0)))}
            className="w-28 rounded-md border border-line bg-white px-2 py-1.5 font-mono"
          />
        </label>
        <div className="text-right text-sm">
          <div className="text-muted">Voor {packages} {packages === 1 ? "pakket" : "pakketten"}</div>
          <div className="font-mono text-2xl font-bold">{euro(computed.total)}</div>
          <div className="text-xs text-muted">excl. btw · {euro(Math.round(computed.perPackage))} per pakket</div>
        </div>
      </section>

      {missing.length > 0 ? (
        <p className="flex gap-2 rounded-lg bg-lamp-soft p-3 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          Nog geen gekozen leverancier voor: {missing.join(", ")}. Deze staan niet in de lijst.
        </p>
      ) : null}

      {computed.groups.map(([supplierId, lines]) => {
        const sub = lines.reduce((s, l) => s + l.cost, 0);
        const first = lines[0];
        return (
          <section key={supplierId} className="overflow-hidden rounded-xl border border-line bg-surface">
            <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line bg-paper px-4 py-3">
              <h2 className="flex items-center gap-2 font-semibold">
                <ShoppingBasket className="size-4" aria-hidden />
                <a href={first.supplierUrl} target="_blank" rel="noreferrer" className="hover:underline">
                  {first.supplierName}
                </a>
                <span className="text-xs font-normal text-muted">
                  {first.leadTimeWorkdays === 0 ? "ophalen in de winkel" : first.leadTimeWorkdays ? `± ${first.leadTimeWorkdays} werkdagen` : ""}
                </span>
              </h2>
              <span className="font-mono text-sm font-semibold">{euro(sub)}</span>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="text-left text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-4 py-2">Wat</th>
                    <th className="px-2 py-2 text-right">Per pakket</th>
                    <th className="px-2 py-2 text-right">Nodig</th>
                    <th className="px-2 py-2 text-right">Kopen</th>
                    <th className="px-2 py-2 text-right">Kosten</th>
                    <th className="px-4 py-2 text-right">Bestellen</th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((l) => (
                    <tr key={`${l.productId}-${l.component}`} className={`border-t border-line ${l.packs === 0 ? "text-muted" : ""}`}>
                      <td className="px-4 py-2">
                        <div className="font-medium text-ink">{l.article}</div>
                        <div className="text-xs text-muted">
                          voor: {l.productName}
                          {l.component !== l.productName ? ` · ${l.component}` : ""}
                          {l.confidence !== "gezien" ? " · prijs niet zelf gezien" : ""}
                        </div>
                      </td>
                      <td className="px-2 py-2 text-right font-mono">{l.perPackage}</td>
                      <td className="px-2 py-2 text-right font-mono">{l.need}</td>
                      <td className="px-2 py-2 text-right font-mono font-semibold text-ink">
                        {l.packs > 0 ? (l.packSize > 1 ? `${l.packs} × ${l.packSize} st.` : `${l.packs} st.`) : "–"}
                      </td>
                      <td className="px-2 py-2 text-right font-mono">{l.packs > 0 ? euro(l.cost) : "–"}</td>
                      <td className="px-4 py-2 text-right">
                        <a
                          href={l.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md bg-pine px-2.5 py-1 text-xs font-semibold text-white hover:bg-pine-deep"
                        >
                          Openen <ExternalLink className="size-3" aria-hidden />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </div>
  );
}
