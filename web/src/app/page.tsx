import Link from "next/link";
import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import { pkg } from "@/components/catalog/lookup";
import { FaqList } from "@/components/faq/FaqList";
import { faq } from "@/components/faq/faq-data";
import { AddPackageButton } from "@/components/package/AddPackageButton";
import { ContentsList } from "@/components/package/ContentsList";
import { PriceTag } from "@/components/package/PriceTag";
import { JsonLd } from "@/components/ui/JsonLd";
import { container, eyebrow } from "@/components/ui/styles";

const homeFaq = faq.slice(0, 4);

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: homeFaq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />

      <section className="border-b border-line">
        <div className={clsx(container, "grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.2fr_0.8fr] lg:py-20")}>
          <div>
            <p className={eyebrow}>{pkg.name}</p>
            <h1 className="mt-4 font-display text-[2.5rem] font-extrabold leading-[1] text-ink sm:text-6xl">
              Klaar voor als stroom en gas wegvallen.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/80 sm:text-xl">
              Koken, licht, warmte, radio en opladen: alles in één pakket voor je huishouden.
            </p>
          </div>
          <div className="rounded-2xl border-2 border-ink bg-surface p-5 sm:p-6">
            <PriceTag />
            <AddPackageButton className="mt-4" />
          </div>
        </div>
      </section>

      <section aria-labelledby="inhoud-titel" className="py-14 sm:py-16">
        <div className={container}>
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="inhoud-titel" className="font-display text-3xl font-extrabold">
              Dit zit erin
            </h2>
            <Link href="/pakket" className="inline-flex items-center gap-1.5 font-bold text-pine underline-offset-4 hover:underline">
              Naar het pakket <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-6">
            <ContentsList />
          </div>
          <p className="mt-6 text-[16px] text-ink/80">Eten en water koop je zelf of voeg je toe bij de kassa.</p>
        </div>
      </section>

      <section aria-labelledby="faq-titel" className="border-t border-line py-14 sm:py-16">
        <div className={clsx(container, "max-w-3xl")}>
          <h2 id="faq-titel" className="font-display text-3xl font-extrabold">
            Vragen
          </h2>
          <div className="mt-6">
            <FaqList items={homeFaq} />
          </div>
        </div>
      </section>
    </>
  );
}
