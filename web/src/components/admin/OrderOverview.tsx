"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Check, ExternalLink, Search } from "lucide-react";
import type { SourcingOption, Supplier } from "@/data/admin/sourcing";

export interface OverviewProduct {
  id: string;
  name: string;
  category: string;
  categoryOrder: number;
  inBundles: Array<{ name: string; quantity: number }>;
}

const MAX_WORKDAYS = 4;
const MAX_MOQ = 100;
const MAX_FIRST_ORDER_CENTS = 30_000;

const euro = (cents: number) => new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(cents / 100);
const confLabel = { gezien: "prijs gezien", snippet: "uit zoekresultaat", schatting: "schatting" } as const;

/** Toetst een optie aan de inkoopregels van de eigenaar. */
export function ruleProblems(o: SourcingOption, supplier?: Supplier): string[] {
  const problems: string[] = [];
  const minOrder = Math.ceil(o.moq / o.packSize) * o.packPriceCents;
  if (o.leadTimeWorkdays === undefined) problems.push("levertijd onbekend");
  else if (o.leadTimeWorkdays > MAX_WORKDAYS) problems.push(`levertijd ${o.leadTimeWorkdays} werkdagen (max ${MAX_WORKDAYS})`);
  if (o.moq > MAX_MOQ && minOrder > MAX_FIRST_ORDER_CENTS) problems.push(`MOQ ${o.moq} en minimale bestelling ${euro(minOrder)} (max ${euro(MAX_FIRST_ORDER_CENTS)})`);
  if (supplier && supplier.country === "CN") problems.push("import uit China");
  return problems;
}

export function OrderOverview({
  products,
  sourcing,
  suppliers,
}: {
  products: OverviewProduct[];
  sourcing: SourcingOption[];
  suppliers: Supplier[];
}) {
  const [query, setQuery] = useState("");
  const [supplierFilter, setSupplierFilter] = useState("");
  const [view, setView] = useState<"product" | "leverancier">("product");
  const supplierById = useMemo(() => new Map(suppliers.map((s) => [s.id, s])), [suppliers]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.flatMap((p) => {
      const chosen = sourcing.filter((o) => o.productId === p.id && o.chosen);
      const alternatives = sourcing.filter((o) => o.productId === p.id && !o.chosen);
      const list = chosen.length ? chosen : [null];
      return list
        .map((o) => ({ product: p, option: o, alternatives }))
        .filter(({ product, option }) => {
          if (supplierFilter && option?.supplierId !== supplierFilter) return false;
          if (!q) return true;
          const s = option ? supplierById.get(option.supplierId)?.name ?? "" : "";
          return [product.name, product.category, option?.article ?? "", s].join(" ").toLowerCase().includes(q);
        });
    });
  }, [products, sourcing, query, supplierFilter, supplierById]);

  const usedSuppliers = useMemo(
    () => suppliers.filter((s) => sourcing.some((o) => o.chosen && o.supplierId === s.id)),
    [suppliers, sourcing],
  );
  const problemCount = rows.filter((r) => r.option && ruleProblems(r.option, supplierById.get(r.option.supplierId)).length).length;
  const missingCount = rows.filter((r) => !r.option).length;

  const sorted =
    view === "leverancier"
      ? [...rows].sort((a, b) =>
          (a.option ? supplierById.get(a.option.supplierId)?.name ?? "" : "~").localeCompare(
            b.option ? supplierById.get(b.option.supplierId)?.name ?? "" : "~",
          ),
        )
      : rows;

  let lastGroup = "";

  return (
    <div>
      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-end gap-3 text-sm">
        <label className="flex min-w-56 flex-1 flex-col gap-1">
          Zoeken
          <span className="relative">
            <Search className="pointer-events-none absolute left-2 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Product, artikel of leverancier"
              className="w-full rounded-md border border-line bg-white py-1.5 pl-8 pr-2"
            />
          </span>
        </label>
        <label className="flex flex-col gap-1">
          Leverancier
          <select value={supplierFilter} onChange={(e) => setSupplierFilter(e.target.value)} className="rounded-md border border-line bg-white px-2 py-1.5">
            <option value="">Alle ({usedSuppliers.length})</option>
            {usedSuppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-col gap-1">
          Ordenen
          <div className="inline-flex rounded-md border border-line bg-white p-0.5">
            {(["product", "leverancier"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`rounded px-2.5 py-1 font-semibold ${view === v ? "bg-pine text-white" : "text-muted hover:text-ink"}`}
              >
                per {v}
              </button>
            ))}
          </div>
        </div>
        <p className="ml-auto text-xs text-muted">
          {rows.length} regels ·{" "}
          {problemCount ? <span className="font-semibold text-co">{problemCount} voldoen niet aan de regels</span> : "alles volgens de regels"}
          {missingCount ? <span className="font-semibold text-co"> · {missingCount} zonder leverancier</span> : null}
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[1040px] text-sm">
          <thead className="bg-paper text-left text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-2">Product</th>
              <th className="px-3 py-2">Leverancier · artikel</th>
              <th className="px-3 py-2 text-right">Prijs/st. excl.</th>
              <th className="px-3 py-2 text-right">MOQ</th>
              <th className="px-3 py-2 text-right">Min. bestelling</th>
              <th className="px-3 py-2 text-center">Levertijd</th>
              <th className="px-3 py-2">Regels</th>
              <th className="px-3 py-2 text-right">Bestellen</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(({ product: p, option: o, alternatives }, idx) => {
              const supplier = o ? supplierById.get(o.supplierId) : undefined;
              const group = view === "product" ? p.category : supplier?.name ?? "Nog geen leverancier";
              const showGroup = group !== lastGroup;
              lastGroup = group;
              const problems = o ? ruleProblems(o, supplier) : ["nog geen leverancier"];
              const unit = o ? Math.round(o.packPriceCents / o.packSize) : 0;
              const minOrder = o ? Math.ceil(o.moq / o.packSize) * o.packPriceCents : 0;
              return (
                <FragmentRow key={`${p.id}-${o?.component ?? "x"}-${idx}`}>
                  {showGroup ? (
                    <tr className="bg-sage/50">
                      <th colSpan={8} className="px-3 py-1.5 text-left font-mono text-xs uppercase tracking-wider text-pine">
                        {group}
                        {view === "leverancier" && supplier ? (
                          <a href={supplier.url} target="_blank" rel="noreferrer" className="ml-2 normal-case tracking-normal text-pine underline">
                            website
                          </a>
                        ) : null}
                      </th>
                    </tr>
                  ) : null}
                  <tr className={`border-t border-line align-top ${problems.length ? "bg-co-soft/40" : ""}`}>
                    <td className="px-3 py-2">
                      <div className="font-semibold">{p.name}</div>
                      {o && o.component !== p.name ? <div className="text-xs text-muted">onderdeel: {o.perProduct > 1 ? `${o.perProduct}× ` : ""}{o.component}</div> : null}
                      <div className="mt-1 flex flex-wrap gap-1">
                        {p.inBundles.length ? (
                          p.inBundles.map((b) => (
                            <span key={b.name} className="rounded bg-paper px-1.5 py-0.5 font-mono text-[10px] text-muted">
                              {b.name === "extra bij kassa" ? b.name : `${b.quantity}× ${b.name}`}
                            </span>
                          ))
                        ) : (
                          <span className="rounded bg-paper px-1.5 py-0.5 font-mono text-[10px] text-muted">niet in gebruik</span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      {o ? (
                        <>
                          <div className="font-semibold">{supplier?.name ?? o.supplierId}</div>
                          <div className="text-xs">{o.article}</div>
                          <div className="text-xs text-muted">
                            per {o.packSize} st. · {confLabel[o.confidence]}
                            {o.note ? ` · ${o.note}` : ""}
                          </div>
                          {alternatives.length ? (
                            <details className="mt-1 text-xs">
                              <summary className="cursor-pointer text-pine">Plan B ({alternatives.length})</summary>
                              <ul className="mt-1 space-y-0.5">
                                {alternatives.map((a, i) => (
                                  <li key={i}>
                                    <a href={a.url} target="_blank" rel="noreferrer" className="underline decoration-line">
                                      {supplierById.get(a.supplierId)?.name ?? a.supplierId}: {a.article}
                                    </a>{" "}
                                    — {euro(Math.round(a.packPriceCents / a.packSize))}/st., MOQ {a.moq}
                                    {a.leadTimeWorkdays !== undefined ? `, ${a.leadTimeWorkdays} wd` : ""}
                                  </li>
                                ))}
                              </ul>
                            </details>
                          ) : null}
                        </>
                      ) : (
                        <span className="text-co">Nog geen leverancier</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">{o ? euro(unit) : "–"}</td>
                    <td className="px-3 py-2 text-right font-mono">{o ? o.moq : "–"}</td>
                    <td className={`px-3 py-2 text-right font-mono ${minOrder > MAX_FIRST_ORDER_CENTS ? "text-co" : ""}`}>{o ? euro(minOrder) : "–"}</td>
                    <td className="px-3 py-2 text-center">
                      {o?.leadTimeWorkdays !== undefined ? (
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                            o.leadTimeWorkdays > MAX_WORKDAYS ? "bg-co-soft text-co" : "bg-sage text-pine-deep"
                          }`}
                        >
                          {o.leadTimeWorkdays === 0 ? "direct" : `${o.leadTimeWorkdays} wd`}
                        </span>
                      ) : (
                        <span className="text-xs text-muted">?</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-xs">
                      {problems.length ? (
                        <span className="flex gap-1 text-co">
                          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden /> {problems.join("; ")}
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-pine">
                          <Check className="size-3.5" aria-hidden /> ok
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {o ? (
                        <a
                          href={o.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-pine px-3 py-1.5 text-xs font-semibold text-white hover:bg-pine-deep"
                        >
                          Bestellen <ExternalLink className="size-3.5" aria-hidden />
                        </a>
                      ) : null}
                    </td>
                  </tr>
                </FragmentRow>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">
        Regels: levertijd max. {MAX_WORKDAYS} werkdagen · MOQ max. {MAX_MOQ}, of hoger als de minimale bestelling niet boven {euro(MAX_FIRST_ORDER_CENTS)} komt ·
        Action eerst · zo weinig mogelijk leveranciers. &ldquo;wd&rdquo; = werkdagen.
      </p>
    </div>
  );
}

function FragmentRow({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
