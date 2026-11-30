import Link from "next/link";
import { ArrowRight, CircleAlert, ExternalLink, Store } from "lucide-react";
import { pkg, products } from "@/data/catalog";
import { packageItems, packagePriceCents } from "@/lib/package";
import { openGaps, sourcing, sourcingStatus, sourcingUpdatedAt, suppliers, type Confidence, type SourcingOption } from "@/data/admin/sourcing";
import { formatEuro } from "@/lib/money";
import { Badge, card, PageTitle, td, th } from "../_components/ui";

export const metadata = { title: "Leveranciers" };

const productName = (id: string) => products.find((p) => p.id === id)?.name ?? id;
const supplierName = (id: string) => suppliers.find((s) => s.id === id)?.name ?? id;
const confTone = (c: Confidence) => (c === "gezien" ? "good" : c === "snippet" ? "warn" : "neutral");
const confLabel: Record<Confidence, string> = { gezien: "prijs gezien", snippet: "uit zoekresultaat", schatting: "schatting" };
const unitCost = (o: SourcingOption) => Math.round(o.packPriceCents / o.packSize);

/** Inkoop van het pakket voor N personen bij gekozen bronnen (excl. btw), plus aantal leveranciers. */
function packageCost(persons: number) {
  let cents = 0;
  const used = new Set<string>();
  let missing = 0;
  for (const it of packageItems(pkg, persons)) {
    const opts = sourcing.filter((o) => o.chosen && o.productId === it.productId);
    if (!opts.length) missing++;
    for (const o of opts) {
      cents += (o.packPriceCents / o.packSize) * o.perProduct * it.quantity;
      used.add(o.supplierId);
    }
  }
  return { name: `${persons} ${persons === 1 ? "persoon" : "personen"}`, cents: Math.round(cents), price: packagePriceCents(pkg, persons), suppliers: used.size, missing };
}

export default function AdminLeveranciers() {
  const chosenIds = new Set(sourcing.filter((o) => o.chosen).map((o) => o.supplierId));
  const main = suppliers
    .filter((s) => chosenIds.has(s.id))
    .map((s) => ({ s, opts: sourcing.filter((o) => o.supplierId === s.id && o.chosen) }))
    .sort((a, b) => b.opts.length - a.opts.length);
  const alternatives = suppliers.filter((s) => !chosenIds.has(s.id));
  const altOptions = sourcing.filter((o) => !o.chosen);

  return (
    <>
      <PageTitle sub={<>Stand van {sourcingUpdatedAt}. {sourcingStatus} Alle inkoopprijzen excl. btw.</>}>Leveranciers</PageTitle>

      <Link
        href="/admin/bestellen"
        className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-pine bg-sage px-4 py-3 font-semibold text-pine-deep hover:bg-sage/70"
      >
        Alle producten op een rij, met een knop naar de bestelpagina <ArrowRight aria-hidden className="size-4" />
      </Link>

      {/* Kerncijfers */}
      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className={card}>
          <div className="text-sm text-muted">Leveranciers in gebruik</div>
          <div className="font-display text-3xl font-bold">{main.length}</div>
          <div className="text-xs text-muted">waarvan Action {main.find((m) => m.s.id === "action")?.opts.length ?? 0} artikelen</div>
        </div>
        <div className={card}>
          <div className="text-sm text-muted">Plan B / alternatieven</div>
          <div className="font-display text-3xl font-bold">{alternatives.length}</div>
          <div className="text-xs text-muted">{altOptions.length} alternatieve artikelen</div>
        </div>
        <div className={`${card} border-co/40`}>
          <div className="text-sm text-muted">Nog geen leverancier</div>
          <div className="font-display text-3xl font-bold text-co">{openGaps.length}</div>
          <div className="text-xs text-muted">artikelen met MOQ ≤ 100 nog zoeken</div>
        </div>
        <div className={card}>
          <div className="text-sm text-muted">Inkoop pakket ({pkg.defaultPersons} pers.)</div>
          <div className="font-display text-3xl font-bold">{formatEuro(packageCost(pkg.defaultPersons).cents)}</div>
          <div className="text-xs text-muted">bij gekozen bronnen, zonder ontbrekende artikelen</div>
        </div>
      </div>

      {/* Per pakket */}
      <section className={`${card} mb-10 overflow-x-auto p-0`}>
        <table className="w-full min-w-[560px]">
          <thead>
            <tr>
              <th className={th}>Pakket voor</th>
              <th className={th}>Verkoopprijs</th>
              <th className={th}>Inkoop</th>
              <th className={th}>Aantal leveranciers</th>
              <th className={th}>Artikelen zonder bron</th>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 4].map((n) => {
              const c = packageCost(n);
              return (
                <tr key={n}>
                  <td className={`${td} font-semibold`}>{c.name}</td>
                  <td className={`${td} font-mono`}>{formatEuro(c.price)}</td>
                  <td className={`${td} font-mono`}>{formatEuro(c.cents)}</td>
                  <td className={td}>{c.suppliers}</td>
                  <td className={td}>{c.missing ? <Badge tone="bad">{c.missing}</Badge> : <Badge tone="good">0</Badge>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Hoofdleveranciers */}
      <h2 className="mb-1 font-display text-xl font-bold">Hier koop je in</h2>
      <p className="mb-4 text-sm text-muted">Gekozen leveranciers, met wat je er koopt en wat je nu moet doen.</p>
      <div className="mb-12 grid gap-4 lg:grid-cols-2">
        {main.map(({ s, opts }) => (
          <section key={s.id} className={`${card} flex flex-col`}>
            <div className="flex flex-wrap items-center gap-2">
              <Store aria-hidden className="size-5 text-pine" />
              <h3 className="font-display text-lg font-bold">{s.name}</h3>
              <Badge>{s.type}</Badge>
              <Badge>{s.country}</Badge>
              <a href={s.url} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-pine hover:underline">
                Website <ExternalLink aria-hidden className="size-3.5" />
              </a>
            </div>
            {s.nextStep ? (
              <p className="mt-3 flex gap-2 rounded-lg bg-lamp-soft px-3 py-2 text-sm">
                <ArrowRight aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>
                  <strong>Volgende stap:</strong> {s.nextStep}
                </span>
              </p>
            ) : null}
            <ul className="mt-3 divide-y divide-line text-sm">
              {opts.map((o, i) => (
                <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2">
                  <div className="min-w-0">
                    <a href={o.url} target="_blank" rel="noreferrer" className="font-medium underline decoration-line underline-offset-2">
                      {o.article}
                    </a>
                    <div className="text-xs text-muted">
                      voor {productName(o.productId)} · MOQ {o.moq} · per {o.packSize} st.
                      {o.note ? ` · ${o.note}` : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono">{formatEuro(unitCost(o))}/st.</span>
                    <Badge tone={confTone(o.confidence)}>{confLabel[o.confidence]}</Badge>
                  </div>
                </li>
              ))}
            </ul>
            {[s.b2b, s.notes].filter(Boolean).length ? (
              <p className="mt-auto pt-3 text-xs text-muted">{[s.b2b, s.notes].filter(Boolean).join(" · ")}</p>
            ) : null}
          </section>
        ))}
      </div>

      {/* Ontbrekend */}
      <section className="mb-12 rounded-xl border border-co/30 bg-co-soft p-5">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-co">
          <CircleAlert aria-hidden className="size-5" /> Nog geen leverancier (MOQ ≤ 100)
        </h2>
        <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
          {openGaps.map((g) => (
            <li key={g}>• {g}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm">
          Tip: laat de agent <strong>leveranciers-inkoper</strong> hier gericht naar zoeken, of vraag het na bij military.eu en MBS (zie{" "}
          <Link href="/admin/documenten/inkoop-one-stop" className="font-semibold underline">
            one-stop-onderzoek
          </Link>
          ).
        </p>
      </section>

      {/* Wie levert wat */}
      <h2 className="mb-1 font-display text-xl font-bold">Wie levert wat?</h2>
      <p className="mb-4 text-sm text-muted">Per product: de gekozen bron en het plan B.</p>
      <div className={`${card} mb-12 overflow-x-auto p-0`}>
        <table className="w-full min-w-[760px]">
          <thead>
            <tr>
              <th className={th}>Product</th>
              <th className={th}>Gekozen</th>
              <th className={th}>Inkoop / st.</th>
              <th className={th}>Plan B</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const chosen = sourcing.filter((o) => o.productId === p.id && o.chosen);
              const alt = sourcing.filter((o) => o.productId === p.id && !o.chosen);
              const cost = chosen.reduce((a, o) => a + (o.packPriceCents / o.packSize) * o.perProduct, 0);
              return (
                <tr key={p.id}>
                  <td className={`${td} font-semibold`}>{p.name}</td>
                  <td className={td}>
                    {chosen.length ? [...new Set(chosen.map((o) => supplierName(o.supplierId)))].join(" + ") : <Badge tone="bad">nog zoeken</Badge>}
                  </td>
                  <td className={`${td} font-mono`}>{chosen.length ? formatEuro(Math.round(cost)) : "-"}</td>
                  <td className={`${td} text-muted`}>
                    {alt.length ? alt.map((o) => `${supplierName(o.supplierId)} (${formatEuro(unitCost(o))})`).join(", ") : "-"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Alternatieven */}
      <h2 className="mb-4 font-display text-xl font-bold">Alternatieven en kandidaten</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {alternatives.map((s) => (
          <article key={s.id} className="rounded-xl border border-dashed border-line bg-surface p-4">
            <div className="flex flex-wrap items-center gap-2">
              <a href={s.url} target="_blank" rel="noreferrer" className="font-semibold text-pine underline underline-offset-2">
                {s.name}
              </a>
              <Badge>{s.country}</Badge>
            </div>
            {s.notes ? <p className="mt-1.5 text-sm">{s.notes}</p> : null}
            {s.nextStep ? <p className="mt-1.5 text-xs text-muted">→ {s.nextStep}</p> : null}
          </article>
        ))}
      </div>
    </>
  );
}
