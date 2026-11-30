"use client";

import { Fragment, useActionState, useMemo, useState } from "react";
import { AlertTriangle, RotateCcw, Save, ShoppingCart, Sparkles } from "lucide-react";
import type { PackageDef } from "@/lib/types";
import { packageItems, packagePriceCents } from "@/lib/package";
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
  perPerson: number;
  perHousehold: number;
  upsell: boolean;
  pitch: string;
}

const euro = (cents: number) => new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(cents / 100);
const int = (v: string, max = 100) => Math.max(0, Math.min(max, Math.floor(Number(v)) || 0));
const SHOW_PERSONS = [1, 2, 3, 4, 6];

/** Vergelijkbare vorm: vaste veldvolgorde, items en extra's gesorteerd. */
function normalize(p: PackageDef): string {
  const byId = <T extends { productId: string }>(a: T[]) => [...a].sort((x, y) => x.productId.localeCompare(y.productId));
  return JSON.stringify([
    p.name, p.subtitle, p.minPersons, p.maxPersons, p.defaultPersons, p.basePriceCents, p.perPersonPriceCents,
    byId(p.items).map((i) => [i.productId, i.perPerson, i.perHousehold]),
    byId(p.upsells).map((u) => [u.productId, u.pitch]),
  ]);
}

function toRows(pkg: PackageDef, products: EditorProduct[]): Record<string, Row> {
  return Object.fromEntries(
    products.map((p) => {
      const item = pkg.items.find((i) => i.productId === p.id);
      const up = pkg.upsells.find((u) => u.productId === p.id);
      return [p.id, { perPerson: item?.perPerson ?? 0, perHousehold: item?.perHousehold ?? 0, upsell: Boolean(up), pitch: up?.pitch ?? "" }];
    }),
  );
}

export function PackageEditor({ initial, products }: { initial: PackageDef; products: EditorProduct[] }) {
  const initialRows = useMemo(() => toRows(initial, products), [initial, products]);
  const [meta, setMeta] = useState({
    name: initial.name,
    subtitle: initial.subtitle,
    maxPersons: initial.maxPersons,
    defaultPersons: initial.defaultPersons,
    basePriceCents: initial.basePriceCents,
    perPersonPriceCents: initial.perPersonPriceCents,
  });
  const [rows, setRows] = useState(initialRows);
  const [state, action, pending] = useActionState<SavePackageState, FormData>(savePackage, { ok: true, message: "" });
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  // Het pakket zoals het opgeslagen wordt (volgorde van de catalogus).
  const draft: PackageDef = {
    ...meta,
    minPersons: 1,
    items: products
      .filter((p) => rows[p.id].perPerson + rows[p.id].perHousehold > 0)
      .map((p) => ({ productId: p.id, perPerson: rows[p.id].perPerson, perHousehold: rows[p.id].perHousehold })),
    upsells: products.filter((p) => rows[p.id].upsell).map((p) => ({ productId: p.id, pitch: rows[p.id].pitch.trim() || p.name })),
  };
  const dirty = normalize(draft) !== normalize(initial);

  const statsFor = (persons: number) => {
    let loose = 0, looseEx = 0, cost = 0, pieces = 0;
    for (const it of packageItems(draft, persons)) {
      const p = byId.get(it.productId);
      if (!p) continue;
      pieces += it.quantity;
      loose += p.priceCents * it.quantity;
      looseEx += (p.priceCents / (1 + p.vatRate / 100)) * it.quantity;
      cost += p.costCents * it.quantity;
    }
    const price = packagePriceCents(draft, persons);
    const revenueEx = looseEx ? price / (loose / looseEx) : price / 1.21;
    const gross = revenueEx - cost;
    return { persons, price, loose, cost, pieces, revenueEx, gross, pct: revenueEx ? Math.round((gross / revenueEx) * 100) : 0 };
  };
  const table = SHOW_PERSONS.filter((n) => n <= meta.maxPersons).map(statsFor);

  // Wat kost één extra persoon? (alleen de producten met een aantal "per persoon")
  const perPersonLines = draft.items
    .filter((i) => i.perPerson > 0)
    .map((i) => {
      const p = byId.get(i.productId)!;
      return { id: i.productId, name: p?.name ?? i.productId, qty: i.perPerson, cost: (p?.costCents ?? 0) * i.perPerson, loose: (p?.priceCents ?? 0) * i.perPerson, looseEx: ((p?.priceCents ?? 0) / (1 + (p?.vatRate ?? 21) / 100)) * i.perPerson, noSource: !p?.costCents };
    });
  const extra = perPersonLines.reduce(
    (a, l) => ({ cost: a.cost + l.cost, loose: a.loose + l.loose, looseEx: a.looseEx + l.looseEx }),
    { cost: 0, loose: 0, looseEx: 0 },
  );
  const extraRevenueEx = extra.loose ? meta.perPersonPriceCents / (extra.loose / extra.looseEx) : meta.perPersonPriceCents / 1.09;
  const extraGross = extraRevenueEx - extra.cost;
  const extraPct = extraRevenueEx ? Math.round((extraGross / extraRevenueEx) * 100) : 0;
  const one = statsFor(1);

  // Voorstel ±30% bruto: prijs voor 1 persoon en per extra persoon uit de inkoop.
  const suggest = () => {
    const one = statsFor(1), two = statsFor(2);
    const vat1 = one.loose && one.revenueEx ? one.price / one.revenueEx : 1.15;
    const base = Math.ceil(((one.cost / 0.7) * vat1) / 500) * 500 - 5;
    const extraCost = two.cost - one.cost;
    const per = Math.ceil(((extraCost / 0.7) * 1.1) / 100) * 100;
    setMeta((m) => ({ ...m, basePriceCents: base, perPersonPriceCents: per }));
  };

  const setRow = (id: string, patch: Partial<Row>) => setRows((r) => ({ ...r, [id]: { ...r[id], ...patch } }));
  const warnings = [
    ...table.filter((t) => t.gross < 0).map((t) => `Bij ${t.persons} pers. ligt de prijs onder de inkoop.`),
    ...table.filter((t) => t.gross >= 0 && t.pct < 20).map((t) => `Lage marge bij ${t.persons} pers. (${t.pct}%).`),
    ...table.filter((t) => t.price >= t.loose).map((t) => `Bij ${t.persons} pers. is het pakket niet goedkoper dan de losse prijzen samen.`),
    !draft.items.some((i) => i.productId === "tas-noodpakket") && "Geen opbergtas in het pakket.",
    ...draft.items.filter((i) => !byId.get(i.productId)?.costCents && byId.get(i.productId)?.priceCents).map((i) => `${byId.get(i.productId)?.name}: nog geen inkoopbron.`),
    ...draft.upsells.filter((u) => draft.items.some((i) => i.productId === u.productId)).map((u) => `${byId.get(u.productId)?.name} zit al in het pakket én is extra.`),
  ].filter(Boolean) as string[];

  const groups = [...new Set(products.map((p) => p.category))];

  return (
    <div className="pb-24">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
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
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="block text-xs font-semibold text-muted">
              Prijs voor 1 persoon (€, incl. btw)
              <input type="number" step="0.05" min={1} value={(meta.basePriceCents / 100).toFixed(2)} onChange={(e) => setMeta({ ...meta, basePriceCents: Math.round(Number(e.target.value) * 100) || 0 })} className="mt-1 w-full rounded-md border border-line bg-white px-2 py-1.5 font-mono text-sm text-ink" />
            </label>
            <label className="block text-xs font-semibold text-muted">
              Per extra persoon (€, incl. btw)
              <input type="number" step="0.05" min={0} value={(meta.perPersonPriceCents / 100).toFixed(2)} onChange={(e) => setMeta({ ...meta, perPersonPriceCents: Math.round(Number(e.target.value) * 100) || 0 })} className="mt-1 w-full rounded-md border border-line bg-white px-2 py-1.5 font-mono text-sm text-ink" />
            </label>
            <label className="block text-xs font-semibold text-muted">
              Standaard aantal personen
              <input type="number" min={1} max={meta.maxPersons} value={meta.defaultPersons} onChange={(e) => setMeta({ ...meta, defaultPersons: Math.max(1, int(e.target.value, meta.maxPersons)) })} className="mt-1 w-full rounded-md border border-line bg-white px-2 py-1.5 font-mono text-sm text-ink" />
            </label>
            <label className="block text-xs font-semibold text-muted">
              Maximaal aantal personen
              <input type="number" min={2} max={20} value={meta.maxPersons} onChange={(e) => setMeta({ ...meta, maxPersons: Math.max(2, int(e.target.value, 20)) })} className="mt-1 w-full rounded-md border border-line bg-white px-2 py-1.5 font-mono text-sm text-ink" />
            </label>
          </div>
          <button type="button" onClick={suggest} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-pine hover:underline">
            <Sparkles className="size-3.5" aria-hidden /> Zet prijzen op ±30% marge
          </button>

          {/* Kosten per extra persoon */}
          <div className="mt-4 rounded-lg border border-line bg-paper p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold">Per extra persoon</h3>
              <span className={`font-mono text-sm font-semibold ${extraGross < 0 ? "text-co" : extraPct < 20 ? "text-[#a36a00]" : "text-pine"}`}>
                marge {euro(Math.round(extraGross))} ({extraPct}%)
              </span>
            </div>
            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-0.5 text-sm">
              <dt className="text-muted">Verkoopprijs (incl. btw)</dt>
              <dd className="text-right font-mono">{euro(meta.perPersonPriceCents)}</dd>
              <dt className="text-muted">Omzet excl. btw</dt>
              <dd className="text-right font-mono">{euro(Math.round(extraRevenueEx))}</dd>
              <dt className="font-semibold">Inkoop per extra persoon</dt>
              <dd className="text-right font-mono font-semibold">{euro(Math.round(extra.cost))}</dd>
            </dl>
            {perPersonLines.length ? (
              <ul className="mt-2 space-y-0.5 border-t border-line pt-2 text-xs text-muted">
                {perPersonLines.map((l) => (
                  <li key={l.id} className="flex justify-between gap-2">
                    <span>
                      {l.qty}× {l.name}
                    </span>
                    <span className={`font-mono ${l.noSource ? "text-co" : ""}`}>{l.noSource ? "geen bron" : euro(Math.round(l.cost))}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-muted">Nog geen producten met een aantal per persoon.</p>
            )}
            <p className="mt-2 border-t border-line pt-2 text-xs text-muted">
              Eerste persoon (inclusief alles per huishouden): prijs {euro(meta.basePriceCents)}, inkoop {euro(Math.round(one.cost))}, marge{" "}
              {euro(Math.round(one.gross))} ({one.pct}%).
            </p>
          </div>
        </section>

        {/* Marge per aantal personen */}
        <section className="rounded-xl border border-line bg-surface p-4">
          <h2 className="mb-2 font-semibold">Prijs en marge per aantal personen</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[460px] text-sm">
              <thead className="text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="py-1">Pers.</th>
                  <th className="py-1 text-right">Prijs</th>
                  <th className="py-1 text-right">Los</th>
                  <th className="py-1 text-right">Inkoop</th>
                  <th className="py-1 text-right">Bruto</th>
                  <th className="py-1 text-right">Stuks</th>
                </tr>
              </thead>
              <tbody>
                {table.map((t) => (
                  <tr key={t.persons} className="border-t border-line">
                    <td className="py-1.5 font-semibold">{t.persons}</td>
                    <td className="py-1.5 text-right font-mono">{euro(t.price)}</td>
                    <td className="py-1.5 text-right font-mono text-muted">{euro(t.loose)}</td>
                    <td className="py-1.5 text-right font-mono">{euro(t.cost)}</td>
                    <td className={`py-1.5 text-right font-mono font-semibold ${t.gross < 0 ? "text-co" : t.pct < 20 ? "text-[#a36a00]" : "text-pine"}`}>
                      {euro(Math.round(t.gross))} ({t.pct}%)
                    </td>
                    <td className="py-1.5 text-right font-mono text-muted">{t.pieces}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
        <strong>Per persoon</strong> wordt vermenigvuldigd met het aantal personen; <strong>per huishouden</strong> zit er altijd één keer in. Vink{" "}
        <strong>Extra bij kassa</strong> aan om een product bij het afrekenen aan te bieden (met een korte verkoopzin).
      </p>
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-paper text-left text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="sticky left-0 z-10 bg-paper px-3 py-2">Product</th>
              <th className="px-2 py-2 text-right">Los</th>
              <th className="px-2 py-2 text-right">Inkoop</th>
              <th className="px-2 py-2 text-right">Marge los</th>
              <th className="px-2 py-2 text-center">Per persoon</th>
              <th className="px-2 py-2 text-center">Per huishouden</th>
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
                    const inPkg = r.perPerson + r.perHousehold > 0;
                    const ex = p.priceCents / (1 + p.vatRate / 100);
                    const m = p.priceCents && p.costCents ? Math.round(((ex - p.costCents) / ex) * 100) : null;
                    return (
                      <tr key={p.id} className={`border-t border-line ${inPkg ? "bg-sage/20" : r.upsell ? "bg-lamp-soft/40" : ""}`}>
                        <th scope="row" className="sticky left-0 z-10 bg-surface px-3 py-1.5 text-left font-normal">
                          {p.name}
                        </th>
                        <td className="px-2 py-1.5 text-right font-mono text-xs text-muted">{p.priceCents ? euro(p.priceCents) : "–"}</td>
                        <td className={`px-2 py-1.5 text-right font-mono text-xs ${p.costCents ? "text-muted" : "text-co"}`}>{p.costCents ? euro(p.costCents) : "geen bron"}</td>
                        <td className={`px-2 py-1.5 text-right font-mono text-xs ${m !== null && m < 20 ? "text-co" : "text-muted"}`}>{m === null ? "–" : `${m}%`}</td>
                        <td className="px-2 py-1 text-center">
                          <input type="number" min={0} max={100} aria-label={`${p.name} per persoon`} value={r.perPerson} onChange={(e) => setRow(p.id, { perPerson: int(e.target.value) })} className="w-16 rounded-md border border-line bg-white px-1.5 py-1 text-center font-mono" />
                        </td>
                        <td className="px-2 py-1 text-center">
                          <input type="number" min={0} max={100} aria-label={`${p.name} per huishouden`} value={r.perHousehold} onChange={(e) => setRow(p.id, { perHousehold: int(e.target.value) })} className="w-16 rounded-md border border-line bg-white px-1.5 py-1 text-center font-mono" />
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
                                <input
                                  value={r.pitch}
                                  maxLength={140}
                                  placeholder="Korte verkoopzin"
                                  aria-label={`Verkoopzin ${p.name}`}
                                  onChange={(e) => setRow(p.id, { pitch: e.target.value })}
                                  className="w-full min-w-48 rounded-md border border-line bg-white px-2 py-1 text-xs"
                                />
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
              setMeta({ name: initial.name, subtitle: initial.subtitle, maxPersons: initial.maxPersons, defaultPersons: initial.defaultPersons, basePriceCents: initial.basePriceCents, perPersonPriceCents: initial.perPersonPriceCents });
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
