"use client";

import { useMemo, useState } from "react";
import type { Bundle, Product } from "@/lib/types";
import type { SourcingOption, Supplier } from "@/data/admin/sourcing";
import { buildOrderList, orderListToCsv } from "@/data/admin/order-list";

const euro = (cents: number) => new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(cents / 100);

export function OrderListCalculator({
  bundles,
  products,
  sourcing,
  suppliers,
}: {
  bundles: Bundle[];
  products: Product[];
  sourcing: SourcingOption[];
  suppliers: Supplier[];
}) {
  const [qty, setQty] = useState<Record<string, number>>(() => Object.fromEntries(bundles.map((b) => [b.slug, b.slug === "basis-72" ? 25 : 0])));
  const result = useMemo(() => buildOrderList(bundles, qty, sourcing, suppliers), [bundles, qty, sourcing, suppliers]);
  const totalPacks = Object.values(qty).reduce((a, n) => a + (n || 0), 0);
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
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {bundles.map((b) => (
          <label key={b.slug} className="flex flex-col gap-1 rounded-lg border border-line p-3 text-sm">
            <span className="font-semibold">{b.name}</span>
            <input
              type="number"
              min={0}
              max={10000}
              inputMode="numeric"
              value={qty[b.slug] ?? 0}
              onChange={(e) => setQty((q) => ({ ...q, [b.slug]: Math.max(0, Number(e.target.value) || 0) }))}
              className="rounded-md border border-line bg-white px-2 py-1.5 font-mono"
            />
          </label>
        ))}
      </div>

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
