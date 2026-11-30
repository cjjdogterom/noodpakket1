"use client";

import { Fragment, useActionState, useMemo, useState } from "react";
import { AlertTriangle, RotateCcw, Save, Sparkles, Star } from "lucide-react";
import type { Bundle } from "@/lib/types";
import { saveBundles, type SaveBundlesState } from "@/app/admin/pakketten/actions";

export interface EditorProduct {
  id: string;
  name: string;
  category: string;
  categoryOrder: number;
  priceCents: number; // losse verkoopprijs incl. btw
  vatRate: number;
  costCents: number; // inkoop per stuk excl. btw (0 = geen bron)
}

interface EditBundle {
  slug: Bundle["slug"];
  name: string;
  subtitle: string;
  persons: string;
  priceCents: number;
  highlight: boolean;
  qty: Record<string, number>;
}

const euro = (cents: number) => new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(cents / 100);
const toEdit = (b: Bundle): EditBundle => ({
  slug: b.slug,
  name: b.name,
  subtitle: b.subtitle,
  persons: b.persons,
  priceCents: b.priceCents,
  highlight: Boolean(b.highlight),
  qty: Object.fromEntries(b.items.map((i) => [i.productId, i.quantity])),
});

export function BundleEditor({ initialBundles, products }: { initialBundles: Bundle[]; products: EditorProduct[] }) {
  const initial = useMemo(() => initialBundles.map(toEdit), [initialBundles]);
  const [tiers, setTiers] = useState<EditBundle[]>(initial);
  const [state, action, pending] = useActionState<SaveBundlesState, FormData>(saveBundles, { ok: true, message: "" });
  const dirty = JSON.stringify(tiers) !== JSON.stringify(initial);
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const stats = tiers.map((t) => {
    let loose = 0, looseEx = 0, cost = 0, pieces = 0, kinds = 0, noSource = 0;
    for (const [id, q] of Object.entries(t.qty)) {
      const p = byId.get(id);
      if (!p || q <= 0) continue;
      kinds++;
      pieces += q;
      loose += p.priceCents * q;
      looseEx += (p.priceCents / (1 + p.vatRate / 100)) * q;
      cost += p.costCents * q;
      if (!p.costCents && p.priceCents) noSource++;
    }
    const vatFactor = looseEx ? loose / looseEx : 1.21;
    const revenueEx = t.priceCents / vatFactor;
    const gross = revenueEx - cost;
    const pct = revenueEx ? Math.round((gross / revenueEx) * 100) : 0;
    // voorstel: ~30% bruto, afgerond op x,95
    const suggested = Math.ceil(((cost / 0.7) * vatFactor) / 100 / 5) * 500 - 5;
    return { loose, cost, pieces, kinds, revenueEx, gross, pct, suggested, noSource };
  });

  const update = (i: number, patch: Partial<EditBundle>) => setTiers((all) => all.map((t, j) => (j === i ? { ...t, ...patch } : t)));
  const setQty = (i: number, id: string, value: number) =>
    setTiers((all) => all.map((t, j) => (j === i ? { ...t, qty: { ...t.qty, [id]: Math.max(0, Math.min(100, Math.floor(value) || 0)) } } : t)));

  const payload = JSON.stringify(
    tiers.map((t) => ({
      slug: t.slug,
      name: t.name,
      subtitle: t.subtitle,
      persons: t.persons,
      priceCents: t.priceCents,
      highlight: t.highlight,
      // volgorde van de catalogus aanhouden
      items: products.filter((p) => (t.qty[p.id] ?? 0) > 0).map((p) => ({ productId: p.id, quantity: t.qty[p.id] })),
    })),
  );

  const groups = [...new Set(products.map((p) => p.category))];

  return (
    <div className="pb-24">
      {/* Niveaus */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {tiers.map((t, i) => {
          const s = stats[i];
          const warnings = [
            s.gross < 0 && "Verkoopprijs ligt onder de inkoop.",
            s.gross >= 0 && s.pct < 20 && `Lage marge (${s.pct}%).`,
            t.priceCents >= s.loose && "Pakketprijs is niet lager dan de losse prijzen samen.",
            s.noSource > 0 && `${s.noSource} product(en) zonder inkoopbron: inkoop is te laag geschat.`,
            !t.qty["tas-noodpakket"] && "Geen opbergtas in dit pakket.",
          ].filter(Boolean) as string[];
          return (
            <section key={t.slug} className={`rounded-xl border bg-surface p-4 ${t.highlight ? "border-pine ring-2 ring-pine/20" : "border-line"}`}>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-muted">
                  Niveau {i + 1} · {t.slug}
                </span>
                <label className="flex cursor-pointer items-center gap-1 text-xs font-semibold">
                  <input
                    type="radio"
                    name="highlight"
                    checked={t.highlight}
                    onChange={() => setTiers((all) => all.map((x, j) => ({ ...x, highlight: j === i })))}
                  />
                  <Star className="size-3.5" aria-hidden /> Uitgelicht
                </label>
              </div>
              <label className="mt-2 block text-xs font-semibold text-muted">
                Naam
                <input value={t.name} onChange={(e) => update(i, { name: e.target.value })} className="mt-1 w-full rounded-md border border-line bg-white px-2 py-1.5 text-base font-bold text-ink" />
              </label>
              <label className="mt-2 block text-xs font-semibold text-muted">
                Omschrijving
                <textarea value={t.subtitle} rows={3} onChange={(e) => update(i, { subtitle: e.target.value })} className="mt-1 w-full rounded-md border border-line bg-white px-2 py-1.5 text-sm text-ink" />
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <label className="block text-xs font-semibold text-muted">
                  Prijs incl. btw (€)
                  <input
                    type="number"
                    step="0.05"
                    min={1}
                    value={(t.priceCents / 100).toFixed(2)}
                    onChange={(e) => update(i, { priceCents: Math.round(Number(e.target.value) * 100) || 0 })}
                    className="mt-1 w-full rounded-md border border-line bg-white px-2 py-1.5 font-mono text-sm text-ink"
                  />
                </label>
                <label className="block text-xs font-semibold text-muted">
                  Voor wie
                  <input value={t.persons} onChange={(e) => update(i, { persons: e.target.value })} className="mt-1 w-full rounded-md border border-line bg-white px-2 py-1.5 text-sm text-ink" />
                </label>
              </div>
              <button
                type="button"
                onClick={() => update(i, { priceCents: s.suggested })}
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-pine hover:underline"
              >
                <Sparkles className="size-3.5" aria-hidden /> Zet op ±30% marge ({euro(s.suggested)})
              </button>

              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 border-t border-line pt-3 text-sm">
                <dt className="text-muted">Soorten / stuks</dt>
                <dd className="text-right font-mono">
                  {s.kinds} / {s.pieces}
                </dd>
                <dt className="text-muted">Losse waarde</dt>
                <dd className="text-right font-mono">{euro(s.loose)}</dd>
                <dt className="text-muted">Inkoop</dt>
                <dd className="text-right font-mono">{euro(s.cost)}</dd>
                <dt className="text-muted">Omzet excl. btw</dt>
                <dd className="text-right font-mono">{euro(Math.round(s.revenueEx))}</dd>
                <dt className="font-semibold">Bruto marge</dt>
                <dd className={`text-right font-mono font-semibold ${s.gross < 0 ? "text-co" : s.pct < 20 ? "text-[#a36a00]" : "text-pine"}`}>
                  {euro(Math.round(s.gross))} ({s.pct}%)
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
          );
        })}
      </div>

      {/* Inhoud per niveau */}
      <h2 className="mb-1 mt-10 font-display text-xl font-bold">Inhoud per niveau</h2>
      <p className="mb-4 text-sm text-muted">
        Aantal per pakket (0 = zit er niet in). <span className="rounded bg-sage px-1">Groen</span> = nieuw of meer dan het vorige niveau,{" "}
        <span className="rounded bg-lamp-soft px-1">oranje</span> = minder dan het vorige niveau (dan bevat een hoger niveau niet meer alles van het lagere).
      </p>
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-paper">
            <tr>
              <th className="sticky left-0 z-10 bg-paper px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted">Product</th>
              <th className="px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-muted">Los</th>
              <th className="px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-muted">Inkoop</th>
              {tiers.map((t) => (
                <th key={t.slug} className="px-2 py-2 text-center text-xs font-semibold uppercase tracking-wide text-muted">
                  {t.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => (
              <Fragment key={g}>
                <tr className="bg-sage/50">
                  <th colSpan={3 + tiers.length} className="sticky left-0 px-3 py-1.5 text-left font-mono text-xs uppercase tracking-wider text-pine">
                    {g}
                  </th>
                </tr>
                {products
                  .filter((p) => p.category === g)
                  .map((p) => (
                    <tr key={p.id} className="border-t border-line">
                      <th scope="row" className="sticky left-0 z-10 bg-surface px-3 py-1.5 text-left font-normal">
                        {p.name}
                      </th>
                      <td className="px-2 py-1.5 text-right font-mono text-xs text-muted">{p.priceCents ? euro(p.priceCents) : "–"}</td>
                      <td className={`px-2 py-1.5 text-right font-mono text-xs ${p.costCents ? "text-muted" : "text-co"}`}>
                        {p.costCents ? euro(p.costCents) : "geen bron"}
                      </td>
                      {tiers.map((t, i) => {
                        const q = t.qty[p.id] ?? 0;
                        const prev = i > 0 ? (tiers[i - 1].qty[p.id] ?? 0) : 0;
                        const tone = i > 0 && q < prev ? "bg-lamp-soft" : i > 0 && q > prev ? "bg-sage" : i === 0 && q > 0 ? "bg-sage/40" : "";
                        return (
                          <td key={t.slug} className={`px-2 py-1 text-center ${tone}`}>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              aria-label={`${p.name} in ${t.name}`}
                              value={q}
                              onChange={(e) => setQty(i, p.id, Number(e.target.value))}
                              className="w-16 rounded-md border border-line bg-white px-1.5 py-1 text-center font-mono"
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Opslaan */}
      <form action={action} className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur">
        <input type="hidden" name="bundles" value={payload} />
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <p className={`mr-auto text-sm ${state.message ? (state.ok ? "text-pine" : "text-co") : "text-muted"}`} role="status">
            {state.message || (dirty ? "Je hebt wijzigingen die nog niet zijn opgeslagen." : "Geen wijzigingen.")}
          </p>
          <button
            type="button"
            onClick={() => setTiers(initial)}
            disabled={!dirty || pending}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-semibold text-muted hover:bg-sage disabled:opacity-40"
          >
            <RotateCcw className="size-4" aria-hidden /> Ongedaan maken
          </button>
          <button
            type="submit"
            disabled={!dirty || pending}
            className="inline-flex items-center gap-1.5 rounded-md bg-pine px-4 py-2 text-sm font-semibold text-white hover:bg-pine-deep disabled:opacity-50"
          >
            <Save className="size-4" aria-hidden /> {pending ? "Opslaan…" : "Opslaan"}
          </button>
        </div>
      </form>
    </div>
  );
}
