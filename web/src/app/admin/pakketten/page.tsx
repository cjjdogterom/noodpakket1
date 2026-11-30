import { bundles, bundlesUpdatedAt, products } from "@/data/catalog";
import { sourcing } from "@/data/admin/sourcing";
import { categoryMeta } from "@/components/catalog/categories";
import { BundleEditor, type EditorProduct } from "@/components/admin/BundleEditor";
import { formatDate, PageTitle } from "../_components/ui";

export const metadata = { title: "Pakketten samenstellen" };
export const dynamic = "force-dynamic";

export default function AdminPakketten() {
  // Inkoop per stuk (excl. btw) bij de gekozen bron(nen); 0 = nog geen bron.
  const unitCost = (id: string) =>
    Math.round(
      sourcing.filter((o) => o.chosen && o.productId === id).reduce((a, o) => a + (o.packPriceCents / o.packSize) * o.perProduct, 0),
    );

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
            Stel per niveau samen welke producten erin zitten en hoeveel. Naam, omschrijving en prijs pas je hier ook aan. Inkoop en marge
            rekenen live mee (inkoop uit Leveranciers, excl. btw). Laatst opgeslagen: {formatDate(bundlesUpdatedAt, true)}.
          </>
        }
      >
        Pakketten samenstellen
      </PageTitle>
      <BundleEditor initialBundles={bundles} products={editorProducts} />
    </>
  );
}
