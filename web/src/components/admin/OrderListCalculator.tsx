"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { PackageDef, Product } from "@/lib/types";
import type { SourcingOption, Supplier } from "@/data/admin/sourcing";
import { buildOrderList, orderListToCsv, type PlanRow } from "@/data/admin/order-list";

const euro = (cents: number) => new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(cents / 100);

export function OrderListCalculator({
  pkg,
  products,
  sourcing,
  suppliers,
}: {
  pkg: PackageDef;
  products: Product[];
  sourcing: SourcingOption[];
  suppliers: Supplier[];
}) {
  const [plan, setPlan] = useState<PlanRow[]>([{ persons: pkg.defaultPersons, count: 25 }]);
  const [extras, setExtras] = useState<Record<string, number>>({});
  const result = useMemo(() => buildOrderList(pkg, plan, extras, sourcing, suppliers), [pkg, plan, extras, sourcing, suppliers]);
  const totalPacks = plan.reduce((a, r) => a + (r.count || 0), 0);
  const clamp = (v: string, max: number) => Math.max(0, Math.min(max, Math.floor(Number(v)) || 0));
  const setRow = (i: number, patch: Partial<PlanRow>) => setPlan((rows) => rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const name = (id: string) => products.find((p) => p.id === id)?.name ?? id;

  function downloadCsv() {
    const blob = new Blob(["﻿" + orderListToCsv(result)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `bestellijst-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div>
      <div className="space-y-2">
        {plan.map((r, i) => (
          <div key={i} className="flex flex-wrap items-end gap-3 rounded-lg border border-line p-3 text-sm">
            <label className="flex flex-col gap-1">
              Aantal pakketten
              <input type="number" min={0} max={10000} value={r.count} onChange={(e) => setRow(i, { count: clamp(e.target.value, 10000) })} className="w-28 rounded-md border border-line bg-white px-2 py-1.5 font-mono" />
            </label>
            <span className="pb-2 text-muted">×</span>
            <label className="flex flex-col gap-1">
              Personen per pakket
              <input type="number" min={1} max={pkg.maxPersons} value={r.persons} onChange={(e) => setRow(i, { persons: Math.max(1, clamp(e.target.value, pkg.maxPersons)) })} className="w-28 rounded-md border border-line bg-white px-2 py-1.5 font-mono" />
            </label>
            {plan.length > 1 ? (
              <button type="button" onClick={() => setPlan((rows) => rows.filter((_, j) => j !== i))} className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-co">
                <Trash2 className="size-3.5" aria-hidden /> Weg
              </button>
            ) : null}
          </div>
        ))}
        <button type="button" onClick={() => setPlan((rows) => [...rows, { persons: 4, count: 10 }])} className="inline-flex items-center gap-1 text-sm font-semibold text-pine hover:underline">
          <Plus className="size-4" aria-hidden /> Regel toevoegen (bijv. 10 pakketten voor 4 personen)
        </button>
      </div>

      {pkg.upsells.length ? (
        <details className="mt-4 rounded-lg border border-line p-3 text-sm">
          <summary className="cursor-pointer font-semibold">Verwachte extra&apos;s bij de kassa (optioneel)</summary>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {pkg.upsells.map((u) => (
              <label key={u.productId} className="flex items-center justify-between gap-2">
                <span>{name(u.productId)}</span>
                <input type="number" min={0} max={10000} value={extras[u.productId] ?? 0} onChange={(e) => setExtras((x) => ({ ...x, [u.productId]: clamp(e.target.value, 10000) }))} className="w-20 rounded-md border border-line bg-white px-2 py-1 font-mono" />
              </label>
            ))}
          </div>
        </details>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-paper p-4">
        <div>
          <div className="text-sm text-muted">
            {totalPacks} pakketten · {result.orders.length} leveranciers
          </div>
          <div className="font-display text-2xl font-bold">{euro(result.totalCents)}</div>
          {totalPacks ? <div className="text-xs text-muted">≈ {euro(Math.round(result.totalCents / totalPacks))} per pakket (excl. ontbrekende artikelen)</div> : null}
        </div>
        <button
          type="button"
          onClick={downloadCsv}
          disabled={!result.orders.length}
          className="rounded-md bg-pine px-3 py-2 text-sm font-semibold text-white hover:bg-pine-deep disabled:opacity-50"
        >
          Download als CSV
        </button>
      </div>

      {result.missing.length ? (
        <div className="mt-4 rounded-lg bg-co-soft p-3 text-sm">
          <strong className="text-co">Nog geen leverancier voor:</strong>{" "}
          {result.missing.map((m) => `${name(m.productId)} (${m.quantity}×)`).join(", ")}
        </div>
      ) : null}

      <div className="mt-6 space-y-5">
        {result.orders.map((o) => (
          <section key={o.supplier.id} className="rounded-lg border border-line">
            <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line bg-paper px-4 py-2">
              <a href={o.supplier.url} target="_blank" rel="noreferrer" className="font-semibold text-pine underline underline-offset-2">
                {o.supplier.name}
              </a>
              <span className="font-mono text-sm font-semibold">{euro(o.totalCents)}</span>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-muted">
                    <th className="px-4 py-2">Artikel</th>
                    <th className="px-4 py-2">Nodig</th>
                    <th className="px-4 py-2">Bestellen</th>
                    <th className="px-4 py-2">Kosten</th>
                  </tr>
                </thead>
                <tbody>
                  {o.lines.map((l, i) => (
                    <tr key={i} className="border-t border-line">
                      <td className="px-4 py-2">
                        <a href={l.url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2">
                          {l.article}
                        </a>
                        <div className="text-xs text-muted">
                          {l.component}
                          {l.confidence !== "gezien" ? ` · prijs: ${l.confidence}` : ""}
                        </div>
                      </td>
                      <td className="px-4 py-2 font-mono">{l.unitsNeeded}</td>
                      <td className="px-4 py-2 font-mono">
                        {l.packs} × {l.packSize} st.
                        {l.unitsOrdered > l.unitsNeeded ? <span className="text-xs text-muted"> (+{l.unitsOrdered - l.unitsNeeded} over)</span> : null}
                      </td>
                      <td className="px-4 py-2 font-mono">{euro(l.costCents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
