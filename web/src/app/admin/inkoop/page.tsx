import { pkg, products } from "@/data/catalog";
import { openGaps, sourcing, sourcingStatus, suppliers } from "@/data/admin/sourcing";
import { formatEuro } from "@/lib/money";
import { Badge, card, PageTitle, td, th } from "../_components/ui";
import { OrderListCalculator } from "@/components/admin/OrderListCalculator";

export const metadata = { title: "Inkoop / bestellijst" };

export default function AdminInkoop() {
  const supplierName = (id: string) => suppliers.find((s) => s.id === id)?.name ?? id;

  const rows = products.map((p) => {
    const opts = sourcing.filter((o) => o.productId === p.id && o.chosen);
    const unitCost = opts.reduce((a, o) => a + (o.packPriceCents / o.packSize) * o.perProduct, 0);
    return { p, opts, unitCost };
  });

  return (
    <>
      <PageTitle sub={<>{sourcingStatus} Alle bedragen excl. btw.</>}>Inkoop &amp; bestellijst</PageTitle>

      <section className={`${card} mb-10`}>
        <h2 className="mb-1 font-display text-lg font-bold">Bestellijst maken</h2>
        <p className="mb-4 text-sm text-muted">
          Vul in hoeveel pakketten je wilt samenstellen, en voor hoeveel personen. Je krijgt per leverancier wat je moet bestellen, rekening houdend met verpakkingsgrootte en MOQ.
        </p>
        <OrderListCalculator pkg={pkg} products={products} sourcing={sourcing} suppliers={suppliers} />
      </section>

      <h2 className="mb-4 font-display text-xl font-bold">Producten die je kunt bestellen</h2>
      <div className={`${card} overflow-x-auto p-0`}>
        <table className="w-full min-w-[820px]">
          <thead>
            <tr>
              <th className={th}>Product</th>
              <th className={th}>Onderdelen → leverancier</th>
              <th className={th}>Inkoop / st.</th>
              <th className={th}>Verkoop / st. (incl.)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, opts, unitCost }) => (
              <tr key={p.id}>
                <td className={td}>
                  <div className="font-semibold">{p.name}</div>
                  <div className="font-mono text-[11px] text-muted">{p.id}</div>
                </td>
                <td className={td}>
                  {opts.length ? (
                    <ul className="space-y-1">
                      {opts.map((o, i) => (
                        <li key={i}>
                          {o.perProduct > 1 ? `${o.perProduct}× ` : ""}
                          {o.component} →{" "}
                          <a href={o.url} target="_blank" rel="noreferrer" className="font-medium text-pine underline underline-offset-2">
                            {supplierName(o.supplierId)}
                          </a>{" "}
                          <span className="text-xs text-muted">(MOQ {o.moq})</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Badge tone="bad">nog geen bron met MOQ ≤ 100</Badge>
                  )}
                </td>
                <td className={`${td} font-mono`}>{opts.length ? formatEuro(Math.round(unitCost)) : "-"}</td>
                <td className={`${td} font-mono`}>{p.priceCents ? formatEuro(p.priceCents) : "in pakket"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">Nog open: {openGaps.join(", ")}.</p>
    </>
  );
}
