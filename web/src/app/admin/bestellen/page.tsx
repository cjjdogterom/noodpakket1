import { pkg, products } from "@/data/catalog";
import { sourcing, sourcingStatus, sourcingUpdatedAt, suppliers } from "@/data/admin/sourcing";
import { categoryMeta } from "@/components/catalog/categories";
import { OrderOverview, type OverviewProduct } from "@/components/admin/OrderOverview";
import { PageTitle, TextLink } from "../_components/ui";

export const metadata = { title: "Bestellen" };

export default function AdminBestellen() {
  const list: OverviewProduct[] = products
    .filter((p) => pkg.items.some((i) => i.productId === p.id) || pkg.upsells.some((u) => u.productId === p.id) || p.priceCents > 0)
    .map((p) => {
      const item = pkg.items.find((i) => i.productId === p.id);
      const tags: Array<{ name: string; quantity: number }> = [];
      if (item?.perPerson) tags.push({ name: "per persoon", quantity: item.perPerson });
      if (item?.perHousehold) tags.push({ name: "per huishouden", quantity: item.perHousehold });
      if (pkg.upsells.some((u) => u.productId === p.id)) tags.push({ name: "extra bij kassa", quantity: 1 });
      return {
        id: p.id,
        name: p.name,
        category: categoryMeta[p.category].label,
        categoryOrder: categoryMeta[p.category].order,
        inBundles: tags,
      };
    })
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
