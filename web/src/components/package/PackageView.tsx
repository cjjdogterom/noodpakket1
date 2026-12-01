import clsx from "clsx";
import { packageStats, pkg } from "@/components/catalog/lookup";
import { PackageImage } from "@/components/product/ProductImage";
import { container } from "@/components/ui/styles";
import { AddPackageButton } from "./AddPackageButton";
import { ContentsList } from "./ContentsList";
import { PriceTag } from "./PriceTag";

/** Bovenkant van de pakketpagina plus de inhoud met beelden. */
export function PackageView() {
  const stats = packageStats();
  return (
    <>
      <section className={clsx(container, "grid gap-8 pt-6 sm:pt-10 lg:grid-cols-12 lg:items-center lg:gap-14 lg:pt-14")}>
        <PackageImage priority className="lg:col-span-7" />
        <div className="lg:col-span-5">
          <h1 className="text-[2.5rem] font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl">{pkg.name}</h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-ink/75">{pkg.subtitle}</p>
          <div id="koop" className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
            <PriceTag />
            <AddPackageButton blockOnMobile />
          </div>
          <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-line pt-6 text-sm">
            <div>
              <dt className="text-muted">Inhoud</dt>
              <dd className="mt-1 font-medium">
                {stats.kinds} onderdelen, {stats.pieces} stuks
              </dd>
            </div>
            <div>
              <dt className="text-muted">Niet inbegrepen</dt>
              <dd className="mt-1 font-medium">Eten en water</dd>
            </div>
          </dl>
        </div>
      </section>

      <section aria-labelledby="inhoud-titel" className={clsx(container, "mt-24 sm:mt-32")}>
        <h2 id="inhoud-titel" className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          Wat zit erin
        </h2>
        <p className="mt-3 max-w-[60ch] text-base text-muted">
          Heb je iets hiervan al in huis? Haal het eruit in je winkelwagen, dan betaal je minder.
        </p>
        <div className="mt-10">
          <ContentsList />
        </div>
      </section>

    </>
  );
}
