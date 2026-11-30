import { packageUpdatedAt, pkg, products } from "@/data/catalog";
import { sourcing } from "@/data/admin/sourcing";
import { categoryMeta } from "@/components/catalog/categories";
import { PackageEditor, type EditorProduct } from "@/components/admin/PackageEditor";
import { formatDate, PageTitle } from "../_components/ui";

export const metadata = { title: "Pakket samenstellen" };
export const dynamic = "force-dynamic";

export default function AdminPakket() {
  // Inkoop per stuk (excl. btw) bij de gekozen bron(nen); 0 = nog geen bron.
  const unitCost = (id: string) =>
    Math.round(sourcing.filter((o) => o.chosen && o.productId === id).reduce((a, o) => a + (o.packPriceCents / o.packSize) * o.perProduct, 0));

  const editorProducts: EditorProduct[] = products
    .map((p) => ({
      id: p.id,
      name: p.name,
      category: categoryMeta[p.category].label,
      categoryOrder: categoryMeta[p.category].order,
      priceCents: p.priceCents,
      vatRate: p.vatRate,
      costCents: unitCost(p.id),
    }))
    .sort((a, b) => a.categoryOrder - b.categoryOrder);

  return (
    <>
      <PageTitle
        sub={
          <>
            Stel het noodpakket samen: per product hoeveel er <strong>per persoon</strong> en <strong>per huishouden</strong> in zit, en welke producten
            als <strong>extra bij de kassa</strong> worden aangeboden. Inkoop en marge rekenen live mee (inkoop uit Leveranciers, excl. btw). Laatst
            opgeslagen: {formatDate(packageUpdatedAt, true)}.
          </>
        }
      >
        Pakket samenstellen
      </PageTitle>
      <PackageEditor initial={pkg} products={editorProducts} />
    </>
  );
}
