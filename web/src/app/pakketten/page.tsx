import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import { bundles, products } from "@/data/catalog";
import { BundleCard } from "@/components/catalog/BundleCard";
import { featuredBundles } from "@/components/catalog/featured";
import { categoryMeta } from "@/components/catalog/categories";
import { categoryOrder, formatEuro } from "@/components/catalog/lookup";
import type { Product } from "@/lib/types";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buttonClass, container } from "@/components/ui/styles";

export const metadata: Metadata = {
  title: "Noodpakketten vergelijken",
  description:
    "Vier noodpakketten volgens het 72-uursadvies: Basis 72, Gezin 72, Zonder stroom & gas en Thuisblijf 7 dagen. Vergelijk de inhoud per item.",
};

export default function PakkettenPage() {
  const { featured, others } = featuredBundles();
  const used = products.filter((p) => bundles.some((b) => b.items.some((i) => i.productId === p.id)));
  const groups = [...new Set(used.map((p) => p.category))]
    .sort((a, b) => categoryOrder(a) - categoryOrder(b))
    .map((c) => [c, used.filter((p) => p.category === c)] as [Product["category"], Product[]]);

  return (
    <div className={clsx(container, "py-14 sm:py-20")}>
      <SectionHeading
        as="h1"
        eyebrow="Pakketten"
        title="Kies het pakket dat bij je huishouden past"
        intro="Elk pakket volgt het advies van de Rijksoverheid. Het verschil zit in het aantal personen en in wat je wilt kunnen als ook het gas uitvalt."
      />

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {featured.map((b) => (
          <BundleCard key={b.slug} bundle={b} headingLevel="h2" featured />
        ))}
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {others.map((b) => (
          <BundleCard key={b.slug} bundle={b} headingLevel="h2" />
        ))}
      </div>

      <section aria-labelledby="vergelijk-titel" className="mt-20">
        <h2 id="vergelijk-titel" className="font-display text-2xl font-extrabold sm:text-3xl">
          Wat zit waarin?
        </h2>
        <p className="mt-2 text-[16px] text-ink/80">
          Aantallen per pakket, per onderwerp. Een streepje betekent: zit er niet in. Meer uitleg per item op{" "}
          <Link href="/spullen" className="font-bold text-pine underline underline-offset-4">alle spullen</Link>.
        </p>
        <div className="mt-6 overflow-x-auto rounded-2xl border-2 border-line bg-surface">
          <table className="w-full min-w-[760px] text-left text-[15px]">
            <caption className="sr-only">Vergelijking van de inhoud van alle pakketten</caption>
            <thead>
              <tr className="border-b-2 border-ink">
                <th scope="col" className="px-5 py-3 font-mono text-xs font-medium uppercase tracking-wider text-muted">
                  Item
                </th>
                {bundles.map((b) => (
                  <th key={b.slug} scope="col" className="px-3 py-3 text-center">
                    <Link href={`/pakketten/${b.slug}`} className="font-bold text-pine hover:underline">
                      {b.name}
                    </Link>
                    <span className="block font-mono text-xs font-normal text-muted">{b.persons}</span>
                  </th>
                ))}
              </tr>
            </thead>
            {groups.map(([category, list]) => {
              const meta = categoryMeta[category];
              const Icon = meta.icon;
              return (
                <tbody key={category} className="divide-y divide-dashed divide-line">
                  <tr className="bg-sage/60">
                    <th colSpan={bundles.length + 1} scope="colgroup" className="px-5 py-2 text-left">
                      <span className="inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.14em] text-pine">
                        <Icon className="size-4" aria-hidden="true" /> {meta.label}
                      </span>
                    </th>
                  </tr>
                  {list.map((p) => (
                    <tr key={p.id}>
                      <th scope="row" className="px-5 py-2.5 font-normal">
                        <Link href={`/spullen#${p.id}`} className="hover:text-pine hover:underline">
                          {p.name}
                        </Link>
                      </th>
                      {bundles.map((b) => {
                        const item = b.items.find((i) => i.productId === p.id);
                        return (
                          <td key={b.slug} className="px-3 py-2.5 text-center font-mono text-[13px]">
                            {item ? (
                              <span className="inline-flex min-w-9 justify-center rounded-full bg-sage px-2 py-0.5 font-semibold text-pine-deep">
                                {item.quantity}×
                              </span>
                            ) : (
                              <span className="text-line" aria-label="niet inbegrepen">–</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              );
            })}
            <tfoot>
              <tr className="border-t-2 border-ink">
                <th scope="row" className="px-5 py-3 font-bold">
                  Pakketprijs
                </th>
                {bundles.map((b) => (
                  <td key={b.slug} className="px-3 py-3 text-center font-display text-lg font-extrabold">
                    {formatEuro(b.priceCents)}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
        <Link href="/samenstellen" className={buttonClass("primary", "mt-8")}>
          Al een deel in huis? Stel samen <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
