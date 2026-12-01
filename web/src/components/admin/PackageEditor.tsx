"use client";

import { Fragment, useActionState, useMemo, useState } from "react";
import { AlertTriangle, RotateCcw, Save, ShoppingCart, Sparkles } from "lucide-react";
import type { PackageDef } from "@/lib/types";
import { savePackage, type SavePackageState } from "@/app/admin/pakket/actions";

export interface EditorProduct {
  id: string;
  name: string;
  category: string;
  categoryOrder: number;
  priceCents: number; // losse verkoopprijs incl. btw
  vatRate: number;
  costCents: number; // inkoop per stuk excl. btw (0 = geen bron)
}

interface Row {
  qty: number; // aantal in het standaardpakket
  upsell: boolean;
  pitch: string;
  /** Korting (centen, incl. btw) als de klant dit onderdeel weglaat; 0 = niet weglaatbaar. */
  credit: number;
}

const euro = (cents: number) => new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(cents / 100);
const int = (v: string, max = 100) => Math.max(0, Math.min(max, Math.floor(Number(v)) || 0));

/** Vergelijkbare vorm: vaste veldvolgorde, items en extra's gesorteerd. */
function normalize(p: PackageDef): string {
  const byId = <T extends { productId: string }>(a: T[]) => [...a].sort((x, y) => x.productId.localeCompare(y.productId));
  return JSON.stringify([
    p.name, p.subtitle, p.basePriceCents,
    byId(p.items).map((i) => [i.productId, i.perHousehold + i.perPerson, i.removeCreditCents ?? 0]),
    byId(p.upsells).map((u) => [u.productId, u.pitch]),
  ]);
}

function toRows(pkg: PackageDef, products: EditorProduct[]): Record<string, Row> {
  return Object.fromEntries(
    products.map((p) => {
      const item = pkg.items.find((i) => i.productId === p.id);
      const up = pkg.upsells.find((u) => u.productId === p.id);
      // Eén standaardpakket: aantal = per huishouden (+ eventueel oud "per persoon" voor 1 persoon)
      return [
        p.id,
        { qty: item ? item.perHousehold + item.perPerson : 0, upsell: Boolean(up), pitch: up?.pitch ?? "", credit: item?.removeCreditCents ?? 0 },
      ];
    }),
  );
}

export function PackageEditor({ initial, products }: { initial: PackageDef; products: EditorProduct[] }) {
  const initialRows = useMemo(() => toRows(initial, products), [initial, products]);
  const [meta, setMeta] = useState({ name: initial.name, subtitle: initial.subtitle, priceCents: initial.basePriceCents });
  const [rows, setRows] = useState(initialRows);
  const [state, action, pending] = useActionState<SavePackageState, FormData>(savePackage, { ok: true, message: "" });
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  // Het pakket zoals het opgeslagen wordt: één standaardpakket (geen personenkeuze).
  const draft: PackageDef = {
    name: meta.name,
    subtitle: meta.subtitle,
    minPersons: 1,
    maxPersons: 1,
    defaultPersons: 1,
    basePriceCents: meta.priceCents,
    perPersonPriceCents: 0,
    items: products
      .filter((p) => rows[p.id].qty > 0)
      .map((p) => ({
        productId: p.id,
        perPerson: 0,
        perHousehold: rows[p.id].qty,
        ...(rows[p.id].credit > 0 ? { removeCreditCents: rows[p.id].credit } : {}),
      })),
    upsells: products.filter((p) => rows[p.id].upsell).map((p) => ({ productId: p.id, pitch: rows[p.id].pitch.trim() || p.name })),
  };
  const dirty = normalize(draft) !== normalize(initial);

  // Totalen van het pakket
  const lines = draft.items.map((i) => {
    const p = byId.get(i.productId)!;
    return { ...i, p, cost: p.costCents * i.perHousehold, loose: p.priceCents * i.perHousehold, looseEx: (p.priceCents / (1 + p.vatRate / 100)) * i.perHousehold };
  });
  const cost = lines.reduce((a, l) => a + l.cost, 0);
  const loose = lines.reduce((a, l) => a + l.loose, 0);
  const looseEx = lines.reduce((a, l) => a + l.looseEx, 0);
  const pieces = lines.reduce((a, l) => a + l.perHousehold, 0);
  const vatFactor = looseEx ? loose / looseEx : 1.21;
  const revenueEx = meta.priceCents / vatFactor;
  const gross = revenueEx - cost;
  const pct = revenueEx ? Math.round((gross / revenueEx) * 100) : 0;
  const suggested = Math.ceil(((cost / 0.7) * vatFactor) / 500) * 500 - 5; // ±30% bruto, op x4,95 / x9,95

  const setRow = (id: string, patch: Partial<Row>) => setRows((r) => ({ ...r, [id]: { ...r[id], ...patch } }));
  const warnings = [
    gross < 0 && "De prijs ligt onder de inkoop.",
    gross >= 0 && pct < 20 && `Lage marge (${pct}%).`,
    loose && meta.priceCents >= loose && "Het pakket is niet goedkoper dan de losse prijzen samen.",
    draft.items.some((i) => i.productId === "kooktoestel-cartouche") &&
      !draft.items.some((i) => i.productId === "co-melder") &&
      "Gasstel in het pakket zonder CO-melder: overweeg de CO-melder in het pakket op te nemen.",
    ...lines.filter((l) => !l.p.costCents && l.p.priceCents).map((l) => `${l.p.name}: nog geen inkoopbron.`),
    ...draft.upsells.filter((u) => draft.items.some((i) => i.productId === u.productId)).map((u) => `${byId.get(u.productId)?.name} zit al in het pakket én is extra.`),
  ].filter(Boolean) as string[];

  const groups = [...new Set(products.map((p) => p.category))];

  return (
    <div className="pb-24">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Naam, prijs */}
        <section className="rounded-xl border border-line bg-surface p-4">
          <label className="block text-xs font-semibold text-muted">
            Naam
            <input value={meta.name} onChange={(e) => setMeta({ ...meta, name: e.target.value })} className="mt-1 w-full rounded-md border border-line bg-white px-2 py-1.5 text-base font-bold text-ink" />
          </label>
          <label className="mt-2 block text-xs font-semibold text-muted">
            Omschrijving
            <textarea value={meta.subtitle} rows={3} onChange={(e) => setMeta({ ...meta, subtitle: e.target.value })} className="mt-1 w-full rounded-md border border-line bg-white px-2 py-1.5 text-sm text-ink" />
          </label>
          <label className="mt-2 block max-w-56 text-xs font-semibold text-muted">
            Pakketprijs (€, incl. btw)
            <input type="number" step="0.05" min={1} value={(meta.priceCents / 100).toFixed(2)} onChange={(e) => setMeta({ ...meta, priceCents: Math.round(Number(e.target.value) * 100) || 0 })} className="mt-1 w-full rounded-md border border-line bg-white px-2 py-1.5 font-mono text-sm text-ink" />
          </label>
          <button type="button" onClick={() => setMeta({ ...meta, priceCents: suggested })} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-pine hover:underline">
            <Sparkles className="size-3.5" aria-hidden /> Zet op ±30% marge ({euro(suggested)})
          </button>
        </section>

        {/* Kosten en marge */}
        <section className="rounded-xl border border-line bg-surface p-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">Inkoop en marge</h2>
            <span className={`font-mono font-semibold ${gross < 0 ? "text-co" : pct < 20 ? "text-[#a36a00]" : "text-pine"}`}>
              {euro(Math.round(gross))} ({pct}%)
            </span>
          </div>
          <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-0.5 text-sm">
            <dt className="text-muted">Pakketprijs (incl. btw)</dt>
            <dd className="text-right font-mono">{euro(meta.priceCents)}</dd>
            <dt className="text-muted">Omzet excl. btw</dt>
            <dd className="text-right font-mono">{euro(Math.round(revenueEx))}</dd>
            <dt className="font-semibold">Inkoop</dt>
            <dd className="text-right font-mono font-semibold">{euro(Math.round(cost))}</dd>
            <dt className="text-muted">Losse waarde (incl. btw)</dt>
            <dd className="text-right font-mono text-muted">{euro(loose)}</dd>
            <dt className="text-muted">Spullen</dt>
            <dd className="text-right font-mono text-muted">
              {pieces} stuks · {lines.length} soorten
            </dd>
          </dl>
          {warnings.length ? (
            <ul className="mt-3 space-y-1 rounded-lg bg-lamp-soft p-2 text-xs">
              {warnings.map((w) => (
                <li key={w} className="flex gap-1.5">
                  <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden /> {w}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      </div>

      {/* Inhoud */}
      <h2 className="mb-1 mt-10 font-display text-xl font-bold">Inhoud en extra&apos;s</h2>
      <p className="mb-4 text-sm text-muted">
        Vul per product in hoeveel er in het pakket zit (0 = niet). Bij <strong>Korting bij weglaten</strong> vul je in hoeveel het pakket goedkoper
        wordt als een klant dit onderdeel al heeft en het in de winkelwagen weglaat (0 = kan niet worden weggelaten). Vink{" "}
        <strong>Extra bij kassa</strong> aan om een product bij het afrekenen aan te bieden, met een korte verkoopzin.
      </p>
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[940px] text-sm">
          <thead className="bg-paper text-left text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="sticky left-0 z-10 bg-paper px-3 py-2">Product</th>
              <th className="px-2 py-2 text-right">Los</th>
              <th className="px-2 py-2 text-right">Inkoop</th>
              <th className="px-2 py-2 text-right">Marge los</th>
              <th className="px-2 py-2 text-center">In pakket</th>
              <th className="px-2 py-2 text-center">Korting bij weglaten</th>
              <th className="px-2 py-2">Extra bij kassa</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => (
              <Fragment key={g}>
                <tr className="bg-sage/50">
                  <th colSpan={7} className="sticky left-0 px-3 py-1.5 text-left font-mono text-xs uppercase tracking-wider text-pine">
                    {g}
                  </th>
                </tr>
                {products
                  .filter((p) => p.category === g)
                  .map((p) => {
                    const r = rows[p.id];
                    const ex = p.priceCents / (1 + p.vatRate / 100);
                    const m = p.priceCents && p.costCents ? Math.round(((ex - p.costCents) / ex) * 100) : null;
                    return (
                      <tr key={p.id} className={`border-t border-line ${r.qty > 0 ? "bg-sage/20" : r.upsell ? "bg-lamp-soft/40" : ""}`}>
                        <th scope="row" className="sticky left-0 z-10 bg-surface px-3 py-1.5 text-left font-normal">
                          {p.name}
                        </th>
                        <td className="px-2 py-1.5 text-right font-mono text-xs text-muted">{p.priceCents ? euro(p.priceCents) : "–"}</td>
                        <td className={`px-2 py-1.5 text-right font-mono text-xs ${p.costCents ? "text-muted" : "text-co"}`}>{p.costCents ? euro(p.costCents) : "geen bron"}</td>
                        <td className={`px-2 py-1.5 text-right font-mono text-xs ${m !== null && m < 20 ? "text-co" : "text-muted"}`}>{m === null ? "–" : `${m}%`}</td>
                        <td className="px-2 py-1 text-center">
                          <input type="number" min={0} max={100} aria-label={`${p.name} in pakket`} value={r.qty} onChange={(e) => setRow(p.id, { qty: int(e.target.value) })} className="w-16 rounded-md border border-line bg-white px-1.5 py-1 text-center font-mono" />
                        </td>
                        <td className="px-2 py-1 text-center">
                          {r.qty > 0 ? (
                            <span className="inline-flex items-center gap-1 font-mono text-xs text-muted">
                              −€
                              <input
                                type="number"
                                step="0.50"
                                min={0}
                                aria-label={`Korting als ${p.name} wordt weggelaten`}
                                value={(r.credit / 100).toFixed(2)}
                                onChange={(e) => setRow(p.id, { credit: Math.max(0, Math.round(Number(e.target.value) * 100) || 0) })}
                                className="w-20 rounded-md border border-line bg-white px-1.5 py-1 text-right font-mono text-sm text-ink"
                              />
                            </span>
                          ) : (
                            <span className="text-xs text-muted">–</span>
                          )}
                        </td>
                        <td className="px-2 py-1">
                          {p.id === "tas-noodpakket" || !p.priceCents ? (
                            <span className="text-xs text-muted">–</span>
                          ) : (
                            <div className="flex items-center gap-2">
                              <label className="flex items-center gap-1 text-xs font-semibold">
                                <input type="checkbox" checked={r.upsell} onChange={(e) => setRow(p.id, { upsell: e.target.checked })} />
                                <ShoppingCart className="size-3.5" aria-hidden />
                              </label>
                              {r.upsell ? (
                                <input value={r.pitch} maxLength={140} placeholder="Korte verkoopzin" aria-label={`Verkoopzin ${p.name}`} onChange={(e) => setRow(p.id, { pitch: e.target.value })} className="w-full min-w-48 rounded-md border border-line bg-white px-2 py-1 text-xs" />
                              ) : null}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Opslaan */}
      <form action={action} className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur">
        <input type="hidden" name="package" value={JSON.stringify(draft)} />
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <p className={`mr-auto text-sm ${state.message ? (state.ok ? "text-pine" : "text-co") : "text-muted"}`} role="status">
            {state.message || (dirty ? "Je hebt wijzigingen die nog niet zijn opgeslagen." : "Geen wijzigingen.")}
          </p>
          <button
            type="button"
            onClick={() => {
              setRows(initialRows);
              setMeta({ name: initial.name, subtitle: initial.subtitle, priceCents: initial.basePriceCents });
            }}
            disabled={!dirty || pending}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-semibold text-muted hover:bg-sage disabled:opacity-40"
          >
            <RotateCcw className="size-4" aria-hidden /> Ongedaan maken
          </button>
          <button type="submit" disabled={!dirty || pending} className="inline-flex items-center gap-1.5 rounded-md bg-pine px-4 py-2 text-sm font-semibold text-white hover:bg-pine-deep disabled:opacity-50">
            <Save className="size-4" aria-hidden /> {pending ? "Opslaan…" : "Opslaan"}
          </button>
        </div>
      </form>
    </div>
  );
}
