import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { ArrowDown, ArrowRight } from "lucide-react";
import { formatEuro, packagePrice, pkg } from "@/components/catalog/lookup";
import { FaqList } from "@/components/faq/FaqList";
import { faq } from "@/components/faq/faq-data";
import { HeroPhotos } from "@/components/home/HeroPhotos";
import { AddPackageButton } from "@/components/package/AddPackageButton";
import { ContentsChecklist } from "@/components/package/ContentsChecklist";
import { PriceTag } from "@/components/package/PriceTag";
import { StickyBuyBar } from "@/components/package/StickyBuyBar";
import { WithProductVisuals } from "@/components/product/WithProductVisuals";
import { JsonLd } from "@/components/ui/JsonLd";
import { container } from "@/components/ui/styles";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const homeFaq = faq.slice(0, 4);

/**
 * Wat je met het pakket kunt, in getallen uit de productgegevens.
 * Bewust een lijst met regels (geen kaartjes): wat het doet, en waarmee.
 */
const uses: Array<{ what: string; amount: string; how: string }> = [
  { what: "Koken", amount: "4,5 tot 6 uur vuur", how: "Gasstel met 3 butaan-cassettes van 227 g. Water koken, soep opwarmen, koffie zetten." },
  { what: "Licht", amount: "± 400 uur kaarslicht", how: "100 waxinelichtjes van 4 uur, een LED-lantaarn voor de kamer, een zaklamp van 350 lumen en een hoofdlamp voor de trap." },
  { what: "Warmte", amount: "5 dekens", how: "2 fleecedekens voor op de bank en 3 reddingsdekens die je lichaamswarmte vasthouden." },
  { what: "Nieuws", amount: "Zonder batterij", how: "Noodradio met slinger en zonnepaneel, zodat je de calamiteitenzender blijft horen." },
  { what: "Opladen", amount: "2–3 keer je telefoon", how: "Powerbank van 10.000 mAh, plus 20 AA- en 20 AAA-batterijen voor de lampen en de lantaarn." },
];

export default function HomePage() {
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

      <section className={clsx(container, "grid items-center gap-10 pt-10 sm:pt-14 lg:grid-cols-12 lg:gap-14 lg:pt-20")}>
        <div className="lg:col-span-5">
          <h1 className="max-w-[14ch] text-[2.5rem] font-semibold leading-[1.04] tracking-[-0.04em] sm:text-[3.4rem]">
            Het noodpakket voor als stroom en gas uitvallen.
          </h1>
          <p className="mt-6 max-w-[38ch] text-lg leading-relaxed text-ink/75">
            Koken, licht, warmte, nieuws en opladen. Eén doos voor thuis, die je in de kast zet en vergeet tot je hem nodig
            hebt.
          </p>
          <div id="koop" className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
            <PriceTag />
            <AddPackageButton blockOnMobile />
          </div>
          <a
            href="#inhoud-titel"
            className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium text-pine underline-offset-4 hover:underline"
          >
            Heb je iets al in huis? Vink het af <ArrowDown className="size-4" aria-hidden="true" />
          </a>
          <p className="mt-6 text-sm text-muted sm:mt-10">Meestal binnen 5 werkdagen in huis, in Nederland en België. 14 dagen bedenktijd.</p>
        </div>
        <HeroPhotos className="lg:col-span-7" />
      </section>

      <section aria-labelledby="kunnen-titel" className={clsx(container, "mt-28 sm:mt-40")}>
        <h2 id="kunnen-titel" className="max-w-[22ch] text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          Wat je ermee kunt als het donker en koud wordt
        </h2>
        <dl className="mt-10 divide-y divide-line border-y border-line">
          {uses.map((u) => (
            <div key={u.what} className="grid gap-1 py-6 sm:grid-cols-12 sm:gap-6 sm:py-7">
              <dt className="text-lg font-semibold sm:col-span-3">{u.what}</dt>
              <dd className="tabular text-lg text-pine sm:col-span-3">{u.amount}</dd>
              <dd className="max-w-[60ch] text-[15px] leading-relaxed text-ink/70 sm:col-span-6">{u.how}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="inhoud-titel" className={clsx(container, "mt-28 sm:mt-40")}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="inhoud-titel" className="scroll-mt-24 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
            Wat zit erin
          </h2>
          <Link href="/pakket" className="inline-flex items-center gap-1.5 text-[15px] font-medium text-pine underline-offset-4 hover:underline">
            Alles over het pakket <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <p className="mt-3 max-w-[60ch] text-base text-muted">Eten en water zitten er niet in: die heb je meestal al in huis.</p>
        <div className="mt-8 sm:mt-10">
          <ContentsChecklist />
        </div>
      </section>

      <section aria-labelledby="wij-titel" className={clsx(container, "mt-28 grid gap-6 sm:mt-40 lg:grid-cols-12 lg:gap-10")}>
        <div className="lg:col-span-4">
          <h2 id="wij-titel" className="max-w-[14ch] text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
            Twee jongens uit de buurt
          </h2>
        </div>
        <div className="max-w-[60ch] space-y-5 text-lg leading-relaxed text-ink/75 lg:col-span-8">
          <p>
            Wij zijn <strong className="font-semibold text-ink">Jan en Chris</strong>. We wonen in de Lumeijstraat, hier in
            De Baarsjes.
          </p>
          <p>
            Na de stroomuitval merkten we hoe afhankelijk we zijn van stroom en gas. Daarom hebben we dit noodpakket
            samengesteld: alles om thuis door te kunnen, in één doos.
          </p>
          <p>
            We doen dit om de buurt te steunen, zodat iedereen de volgende keer beter voorbereid is. Heb je een vraag? Stuur
            ons gewoon een bericht via de chat.
          </p>
          <p className="text-base font-medium text-ink">Jan en Chris, Lumeijstraat</p>
        </div>
      </section>

      <section aria-labelledby="faq-titel" className={clsx(container, "mt-28 grid gap-10 sm:mt-40 lg:grid-cols-12")}>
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
