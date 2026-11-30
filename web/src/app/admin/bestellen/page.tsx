import { bundles, products } from "@/data/catalog";
import { sourcing, sourcingStatus, sourcingUpdatedAt, suppliers } from "@/data/admin/sourcing";
import { categoryMeta } from "@/components/catalog/categories";
import { OrderOverview, type OverviewProduct } from "@/components/admin/OrderOverview";
import { PageTitle, TextLink } from "../_components/ui";

export const metadata = { title: "Bestellen" };

export default function AdminBestellen() {
  const list: OverviewProduct[] = products
    .filter((p) => bundles.some((b) => b.items.some((i) => i.productId === p.id)) || p.priceCents > 0)
    .map((p) => ({
      id: p.id,
      name: p.name,
      category: categoryMeta[p.category].label,
      categoryOrder: categoryMeta[p.category].order,
      inBundles: bundles.flatMap((b) => {
        const item = b.items.find((i) => i.productId === p.id);
        return item ? [{ name: b.name, quantity: item.quantity }] : [];
      }),
    }))
    .sort((a, b) => a.categoryOrder - b.categoryOrder);

  return (
    <>
      <PageTitle
        sub={
          <>
            Alle producten op een rij, met de gekozen leverancier en een knop naar de pagina waar je bestelt. Stand van {sourcingUpdatedAt}. {sourcingStatus}{" "}
            Hoeveel je nodig hebt voor een aantal pakketten, reken je uit op <TextLink href="/admin/inkoop">Inkoop / bestellijst</TextLink>.
          </>
        }
      >
        Bestellen
      </PageTitle>
      <OrderOverview products={list} sourcing={sourcing} suppliers={suppliers} />
    </>
  );
}
