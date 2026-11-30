import { pkg } from "@/components/catalog/lookup";
import { eyebrow } from "@/components/ui/styles";
import { AddPackageButton } from "./AddPackageButton";
import { ContentsList } from "./ContentsList";
import { PriceTag } from "./PriceTag";

export function PackageView() {
  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:px-8">
          <div>
            <p className={eyebrow}>Bij stroom- en gasuitval</p>
            <h1 className="mt-3 font-display text-[2.6rem] font-extrabold leading-[0.98] sm:text-6xl">{pkg.name}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/80">{pkg.subtitle}</p>
          </div>
          <div className="rounded-2xl border-2 border-ink bg-surface p-5 sm:p-6">
            <PriceTag />
            <AddPackageButton className="mt-4" />
          </div>
        </div>
      </section>

      <section aria-labelledby="inhoud-titel" className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 id="inhoud-titel" className="font-display text-3xl font-extrabold">
          Dit zit erin
        </h2>
        <div className="mt-6">
          <ContentsList showCoNote />
        </div>
      </section>
    </>
  );
}
