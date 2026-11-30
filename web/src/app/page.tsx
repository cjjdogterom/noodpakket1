import Link from "next/link";
import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import { formatEuro, packagePrice, pkg, upsellOffers } from "@/components/catalog/lookup";
import { FaqList } from "@/components/faq/FaqList";
import { faq } from "@/components/faq/faq-data";
import { AddPackageButton } from "@/components/package/AddPackageButton";
import { ContentsGrid } from "@/components/package/ContentsGrid";
import { ExtrasList } from "@/components/package/ExtrasList";
import { PriceTag } from "@/components/package/PriceTag";
import { StickyBuyBar } from "@/components/package/StickyBuyBar";
import { PackageImage } from "@/components/product/ProductImage";
import { WithProductVisuals } from "@/components/product/WithProductVisuals";
import { JsonLd } from "@/components/ui/JsonLd";
import { container, eyebrow } from "@/components/ui/styles";

const homeFaq = faq.slice(0, 4);

export default function HomePage() {
  const offers = upsellOffers();
  const foodOrWaterExtra = offers.some((o) => o.product.category === "water" || o.product.category === "voedsel");

  return (
    <WithProductVisuals>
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

      <section className={clsx(container, "grid items-center gap-10 pt-8 sm:pt-12 lg:grid-cols-12 lg:gap-12 lg:pt-16")}>
        <div className="lg:col-span-5">
          <p className={eyebrow}>{pkg.name}</p>
          <h1 className="mt-4 text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-[4.1rem]">
            <span className="font-light text-muted">Een pakket voor als </span>
            stroom en gas uitvallen.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/75">
            Koken, licht, warmte, radio en opladen. Voor je hele huishouden.
          </p>
          <div id="koop" className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
            <PriceTag />
            <AddPackageButton blockOnMobile />
          </div>
        </div>
        <PackageImage priority className="lg:col-span-7" />
      </section>

      <section aria-labelledby="inhoud-titel" className={clsx(container, "mt-24 sm:mt-36")}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="inhoud-titel" className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
            Wat zit erin
          </h2>
          <Link
            href="/pakket"
            className="group inline-flex items-center gap-1.5 text-[15px] font-medium text-pine underline-offset-4 hover:underline"
          >
            Alles over het pakket
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-10">
          <ContentsGrid />
        </div>
      </section>

      <section aria-labelledby="extra-titel" className={clsx(container, "mt-24 sm:mt-36")}>
        <div className="rounded-[28px] bg-surface px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          <h2 id="extra-titel" className="max-w-2xl text-2xl font-semibold tracking-[-0.03em] sm:text-[2rem]">
            Eten en water zitten er niet in.
          </h2>
          <p className="mt-2 text-base text-muted">
            {foodOrWaterExtra
              ? "Je voegt ze bij de kassa toe als je wilt, net als deze extra's."
              : "Bij de kassa kun je deze extra's toevoegen."}
          </p>
          <div className="mt-10">
            <ExtrasList />
          </div>
        </div>
      </section>

      <section aria-labelledby="faq-titel" className={clsx(container, "mt-24 grid gap-10 sm:mt-36 lg:grid-cols-12")}>
        <div className="lg:col-span-4">
          <h2 id="faq-titel" className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
            Vragen
          </h2>
          <Link href="/faq" className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-medium text-pine underline-offset-4 hover:underline">
            Alle vragen <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="lg:col-span-8">
          <FaqList items={homeFaq} />
        </div>
      </section>

      <StickyBuyBar title={pkg.name} price={formatEuro(packagePrice())} />
    </WithProductVisuals>
  );
}
