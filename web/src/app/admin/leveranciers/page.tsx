import { products } from "@/data/catalog";
import { sourcing, sourcingStatus, sourcingUpdatedAt, suppliers, type Confidence } from "@/data/admin/sourcing";
import { formatEuro } from "@/lib/money";
import { Badge, card, PageTitle, td, th } from "../_components/ui";

export const metadata = { title: "Leveranciers" };

const productName = (id: string) => products.find((p) => p.id === id)?.name ?? id;
const confTone = (c: Confidence) => (c === "gezien" ? "good" : c === "snippet" ? "warn" : "neutral");

export default function AdminLeveranciers() {
  const rows = suppliers
    .map((s) => ({ supplier: s, options: sourcing.filter((o) => o.supplierId === s.id) }))
    .sort((a, b) => b.options.filter((o) => o.chosen).length - a.options.filter((o) => o.chosen).length);

  return (
    <>
      <PageTitle sub={<>Stand van {sourcingUpdatedAt}. {sourcingStatus} Inkoopprijzen zijn excl. btw.</>}>
        Leveranciers ({suppliers.length})
      </PageTitle>

      <div className={`${card} mb-8 overflow-x-auto p-0`}>
        <table className="w-full min-w-[760px]">
          <thead>
            <tr>
              <th className={th}>Leverancier</th>
              <th className={th}>Type</th>
              <th className={th}>Land</th>
              <th className={th}>Gekozen voor</th>
              <th className={th}>Voorwaarden</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ supplier: s, options }) => (
              <tr key={s.id}>
                <td className={td}>
                  <a href={s.url} target="_blank" rel="noreferrer" className="font-semibold text-pine underline underline-offset-2">
                    {s.name}
                  </a>
                </td>
                <td className={td}>
                  <Badge>{s.type}</Badge>
                </td>
                <td className={td}>{s.country}</td>
                <td className={td}>
                  {options.filter((o) => o.chosen).length || <span className="text-muted">alternatief</span>}
                  {options.filter((o) => o.chosen).length ? " artikelen" : null}
                </td>
                <td className={`${td} text-xs text-muted`}>{[s.b2b, s.minOrder, s.notes].filter(Boolean).join(" · ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mb-4 font-display text-xl font-bold">Artikelen per leverancier</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        {rows
          .filter((r) => r.options.length)
          .map(({ supplier: s, options }) => (
            <section key={s.id} className={card}>
              <h3 className="font-semibold">{s.name}</h3>
              <ul className="mt-3 divide-y divide-line text-sm">
                {options.map((o, i) => (
                  <li key={i} className="flex flex-wrap items-baseline justify-between gap-2 py-2">
                    <div>
                      <a href={o.url} target="_blank" rel="noreferrer" className="font-medium underline decoration-line underline-offset-2">
                        {o.article}
                      </a>
                      <div className="text-xs text-muted">
                        voor: {productName(o.productId)} · verpakking {o.packSize} st. · MOQ {o.moq}
                        {o.note ? ` · ${o.note}` : ""}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono">{formatEuro(o.packPriceCents)}</span>
                      <Badge tone={confTone(o.confidence)}>{o.confidence}</Badge>
                      {o.chosen ? <Badge tone="good">gekozen</Badge> : null}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
      </div>
    </>
  );
}
