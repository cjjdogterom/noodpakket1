import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, Check, CircleDashed, Droplets, Flame, Minus, PlugZap, RefreshCw, Users } from "lucide-react";
import { site } from "@/config/site";
import { addOns, bundles } from "@/data/catalog";
import { LevelGrid } from "@/components/catalog/BundleCard";
import { levelTheme } from "@/components/catalog/levels";
import { bundleItems, firstLevelWith, formatEuro, stoveLevelNames } from "@/components/catalog/lookup";
import { itemDeductionCents } from "@/components/configurator/price";
import { HeroPaklijst } from "@/components/home/HeroPaklijst";
import { CoWarning } from "@/components/safety/CoWarning";
import { FaqList } from "@/components/faq/FaqList";
import { faq } from "@/components/faq/faq-data";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buttonClass, container, eyebrow } from "@/components/ui/styles";

/** Naam van het laagste niveau met dit product, voor teksten als "vanaf Lite". */
const from = (productId: string) => firstLevelWith(productId)?.name ?? "";

const advice: Array<{ topic: string; amount: string; ours: boolean | "deels"; note: string }> = [
  { topic: "Drinkwater", amount: "3 L p.p. per dag, 9 L voor 3 dagen", ours: "deels", note: "Houdbaar water + jerrycan die je gratis met kraanwater vult" },
  { topic: "Eten zonder koken", amount: "voor 3 dagen", ours: true, note: "Noodrantsoenen, 5 jaar houdbaar" },
  { topic: "Licht + batterijen", amount: "1 per persoon", ours: true, note: `LED-lantaarn; hoofdlampen en reservebatterijen vanaf ${from("hoofdlamp-led")}` },
  { topic: "Radio op batterij of slinger", amount: "1 per huishouden", ours: true, note: "Slinger, zonnepaneel en USB" },
  { topic: "EHBO-set", amount: "1 per huishouden", ours: true, note: "EHBO-set voor thuis" },
  { topic: "Warmte", amount: "dekens, warme kleding", ours: true, note: `Nooddeken p.p.; fleecedeken vanaf ${from("fleece-deken")}` },
  { topic: "Toilet zonder water", amount: "voor 3 dagen", ours: true, note: "Noodtoiletzakken" },
  { topic: "Kopie belangrijke papieren", amount: "1 map", ours: true, note: "Waterdichte documentenmap" },
  { topic: "Contant geld", amount: "€70 p.p., €30 per kind", ours: false, note: "Zelf toevoegen, envelop zit erin" },
  { topic: "Eigen medicijnen", amount: "minstens 3 dagen", ours: false, note: "Zelf toevoegen" },
];

const steps = [
  { title: "Kies een startniveau", text: "Van Basis tot Max, en het aantal personen in huis." },
  { title: "Vink weg wat je al hebt", text: "Zaklamp in de la? EHBO-doos in de kast? Vink het weg en de prijs zakt mee." },
  { title: "Voeg toe wat je extra wilt", text: "Iets uit een hoger niveau, of meer van iets. Tegen de losse prijs, zonder verrassingen." },
];

const personAddOn = addOns.find((a) => a.id === "extra-persoon");

export default function HomePage() {
  const showcase = bundles[0];
  const showcaseItems = showcase ? bundleItems(showcase) : [];
  const levelStory = bundles
    .map((b, i) => (i === 0 ? `${b.name} volgt het overheidsadvies voor thuis zonder stroom.` : `${b.name}: ${levelTheme[b.slug].theme.toLowerCase()}.`))
    .join(" ");

  const scenarios = [
    {
      icon: PlugZap,
      title: "De stroom valt uit",
      text: "Geen licht, geen internet, je telefoon raakt leeg. Ook een cv-ketel op gas stopt, want de pomp heeft stroom nodig.",
      ours: `Lantaarn, noodradio en powerbank zitten al in ${from("powerbank-10000")}. Een powerbank die bijlaadt op zonlicht: ${from("powerbank-solar-20000")}.`,
    },
    {
      icon: Flame,
      title: "Je kunt niet koken",
      text: "Geen gas of geen stroom voor de inductieplaat: dan geen warm eten en geen heet water.",
      ours: `Mobiel gasstel, fluitketel, warme maaltijden en een CO-melder vanaf ${from("kooktoestel-cartouche")}.`,
    },
    {
      icon: Droplets,
      title: "Het kraanwater stopt",
      text: "Waterpompen hebben ook stroom nodig. Na een tijd kan de kraan droogvallen, en dan spoelt ook je toilet niet door.",
      ours: "Een jerrycan voor gratis kraanwater, houdbaar water, zuiveringstabletten en noodtoiletzakken: in elk pakket.",
    },
  ];

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-line">
        <div className={clsx(container, "grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:py-20")}>
          <div>
            <p className={eyebrow}>Volgens het 72-uursadvies van de Rijksoverheid</p>
            <h1 className="mt-4 font-display text-[2.6rem] font-extrabold leading-[0.98] text-ink sm:text-6xl lg:text-[4.4rem]">
              Betaal alleen voor wat je nog <span className="relative whitespace-nowrap">
                mist.
                <svg className="absolute -bottom-2 left-0 h-3 w-full text-lamp" viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 8 C 30 2, 60 2, 118 7" stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink/80 sm:text-xl">
              Voor als stroom, gas of kraanwater uitvallen en je gewoon thuis blijft. Vier niveaus, van {bundles[0]?.name} tot{" "}
              {bundles.at(-1)?.name}, en bij elk item staat waarom het erin zit. Heb je al een zaklamp of EHBO-doos? Vink het
              weg en de prijs gaat omlaag.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/pakketten" className={buttonClass("primary")}>
                Bekijk de pakketten <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href="#waarom-72-uur" className={buttonClass("secondary")}>
                Waarom 72 uur?
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-ink/80">
              {["Voor thuis", "Per item uitgelegd", "14 dagen bedenktijd"].map((t) => (
                <li key={t} className="inline-flex items-center gap-2">
                  <Check className="size-4 text-pine" aria-hidden="true" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:pl-4">
            <HeroPaklijst />
          </div>
        </div>
      </section>

      {/* THUIS */}
      <section aria-labelledby="thuis-titel" className="py-20">
        <div className={container}>
          <SectionHeading
            id="thuis-titel"
            eyebrow="Je blijft thuis"
            title="Thuis zonder stroom en gas"
            intro="Bij een grote storing blijf je meestal gewoon binnen. Dan valt er ineens veel tegelijk weg. Daar zijn onze pakketten voor gemaakt."
          />
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {scenarios.map(({ icon: Icon, title, text, ours }) => (
              <li key={title} className="flex flex-col rounded-2xl border-2 border-line bg-surface p-6">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-sage text-pine">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-xl font-extrabold">{title}</h3>
                <p className="mt-2 text-[16px] leading-relaxed text-ink/80">{text}</p>
                <p className="mt-4 border-l-4 border-lamp pl-3 text-[15px] leading-relaxed">{ours}</p>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <div className="flex gap-4 rounded-2xl bg-sage p-5">
              <Droplets className="mt-0.5 size-6 shrink-0 text-pine" aria-hidden="true" />
              <p className="text-[16px] leading-relaxed">
                <strong>Water hoef je niet te kopen.</strong> Dreigt er een storing? Vul de opvouwbare jerrycan uit je pakket
                met kraanwater. Dat is gratis, en zo heb je het grootste deel van je water al binnen.
              </p>
            </div>
            <div className="flex gap-4 rounded-2xl bg-sage p-5">
              <Users className="mt-0.5 size-6 shrink-0 text-pine" aria-hidden="true" />
              <p className="text-[16px] leading-relaxed">
                <strong>Elk pakket is voor {bundles[0]?.persons}.</strong>{" "}
                {personAddOn
                  ? `Met meer mensen in huis voeg je per extra persoon '${personAddOn.name}' toe (${formatEuro(personAddOn.priceCents)}).`
                  : null}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WAAROM 72 UUR */}
      <section id="waarom-72-uur" aria-labelledby="waarom-titel" className="scroll-mt-20 border-t border-line py-20">
        <div className={clsx(container, "grid gap-12 lg:grid-cols-[0.9fr_1.1fr]")}>
          <div className="lg:sticky lg:top-24 lg:self-start">
            <SectionHeading
              id="waarom-titel"
              eyebrow="Waarom 72 uur"
              title="Drie dagen zelf vooruit kunnen"
              intro={
                <>
                  <p>
                    Bij een grote storing van stroom, water of internet duurt het even voordat hulp overal is. De overheid vraagt
                    daarom aan ieder huishouden: zorg dat je 72 uur zelf vooruit kunt. Meestal blijf je dan gewoon thuis.
                  </p>
                  <p className="mt-4">
                    Dat is geen reden voor paniek, maar wel voor een doos in de kast. Wij volgen de officiële lijst, zonder extra
                    gadgets.
                  </p>
                </>
              }
            />
            <a
              href="https://www.rijksoverheid.nl/onderwerpen/veiligheidsregios-en-crisisbeheersing/vraag-en-antwoord/wat-zit-er-in-een-noodpakket"
              className="mt-6 inline-flex items-center gap-1.5 font-bold text-pine underline underline-offset-4"
              rel="noopener noreferrer"
              target="_blank"
            >
              Lees het advies op rijksoverheid.nl <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>

          <div className="rounded-2xl border-2 border-line bg-surface p-5 sm:p-7">
            <h3 className="font-mono text-xs font-medium uppercase tracking-[0.16em]">Het advies, naast ons pakket</h3>
            <table className="mt-4 w-full text-left text-[15px]">
              <caption className="sr-only">Officieel advies en wat ons pakket daarvan dekt</caption>
              <thead>
                <tr className="border-b-2 border-ink font-mono text-xs uppercase tracking-wider text-muted">
                  <th scope="col" className="py-2 pr-3 font-medium">Advies</th>
                  <th scope="col" className="hidden py-2 pr-3 font-medium sm:table-cell">Hoeveel</th>
                  <th scope="col" className="py-2 font-medium">In ons pakket</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashed divide-line">
                {advice.map((row) => (
                  <tr key={row.topic}>
                    <th scope="row" className="py-2.5 pr-3 align-top font-bold">
                      {row.topic}
                      <span className="mt-0.5 block text-sm font-normal text-muted sm:hidden">{row.amount}</span>
                    </th>
                    <td className="hidden py-2.5 pr-3 align-top text-muted sm:table-cell">{row.amount}</td>
                    <td className="py-2.5 align-top">
                      <span className="inline-flex items-start gap-2">
                        {row.ours === true ? (
                          <Check className="mt-0.5 size-4 shrink-0 text-pine" aria-label="Ja" />
                        ) : row.ours === "deels" ? (
                          <CircleDashed className="mt-0.5 size-4 shrink-0 text-pine" aria-label="Deels" />
                        ) : (
                          <Minus className="mt-0.5 size-4 shrink-0 text-lamp" aria-label="Nee" />
                        )}
                        <span className={row.ours === false ? "text-muted" : ""}>{row.note}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* PAKKETTEN */}
      <section aria-labelledby="pakketten-titel" className="border-y border-line bg-sage/60 py-20">
        <div className={container}>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              id="pakketten-titel"
              eyebrow="De pakketten"
              title="Vier niveaus, dezelfde spullen"
              intro={`${levelStory} Elk niveau bevat alles van het vorige. Iets ertussenin? Bouw je eigen pakket.`}
            />
            <Link href="/pakketten" className={buttonClass("ghost", "self-start md:self-auto")}>
              Alle pakketten vergelijken <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-10">
            <LevelGrid bundles={bundles} compact />
          </div>
        </div>
      </section>

      {/* HOE HET WERKT */}
      <section aria-labelledby="werkt-titel" className="py-20">
        <div className={container}>
          <SectionHeading
            id="werkt-titel"
            eyebrow="Bouw je eigen pakket"
            title="Je hebt waarschijnlijk al de helft in huis"
            intro="Kant-en-klare pakketten rekenen je ook voor de zaklamp die al in je la ligt. Wij niet. En wil je juist iets meer, dan voeg je dat toe."
          />
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t-2 border-ink pt-5">
                <span className="font-mono text-sm text-muted">Stap {i + 1}</span>
                <h3 className="mt-2 font-display text-xl font-extrabold">{s.title}</h3>
                <p className="mt-2 text-[16px] leading-relaxed text-ink/80">{s.text}</p>
              </li>
            ))}
          </ol>
          <Link href="/samenstellen" className={buttonClass("primary", "mt-10")}>
            Bouw je eigen pakket <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* TRANSPARANTIE */}
      {showcase && (
        <section aria-labelledby="transparant-titel" className="border-t border-line py-20">
          <div className={container}>
            <SectionHeading
              id="transparant-titel"
              eyebrow="Transparant"
              title={`Dit zit in ${showcase.name}, en dit kost het`}
              intro="Per item: waarom het erin zit, wat het los kost en wat er van de pakketprijs af gaat als je het al hebt."
            />
            <div className="mt-10 overflow-x-auto rounded-2xl border-2 border-line bg-surface">
              <table className="w-full min-w-[720px] text-left text-[15px]">
                <caption className="sr-only">Inhoud en prijzen van {showcase.name}</caption>
                <thead>
                  <tr className="border-b-2 border-ink font-mono text-xs uppercase tracking-wider text-muted">
                    <th scope="col" className="px-5 py-3 font-medium">Item</th>
                    <th scope="col" className="px-3 py-3 font-medium">Waarom</th>
                    <th scope="col" className="px-3 py-3 text-right font-medium">Los</th>
                    <th scope="col" className="px-5 py-3 text-right font-medium">Heb je al</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dashed divide-line">
                  {showcaseItems.map(({ product, quantity }) => (
                    <tr key={product.id} className="align-top">
                      <th scope="row" className="px-5 py-3 font-bold">
                        <span className="mr-1.5 font-mono text-[13px] font-normal text-muted">{quantity}×</span>
                        {product.name}
                      </th>
                      <td className="max-w-sm px-3 py-3 text-ink/80">{product.why}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-[13px]">
                        {product.priceCents === 0 ? "inbegrepen" : formatEuro(product.priceCents * quantity)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-[13px] text-pine">
                        {product.optionalInConfigurator ? `− ${formatEuro(itemDeductionCents(showcase, product.id))}` : "zit er altijd in"}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-ink">
                    <th scope="row" colSpan={2} className="px-5 py-3 text-left">
                      Pakketprijs {showcase.name}
                      <span className="block text-sm font-normal text-muted">
                        Vink je spullen weg, dan betaal je minimaal 40% van de pakketprijs.
                      </span>
                    </th>
                    <td colSpan={2} className="px-5 py-3 text-right font-display text-2xl font-extrabold">
                      {formatEuro(showcase.priceCents)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* WAT WE NIET DOEN */}
      <section aria-labelledby="niet-titel" className="bg-pine-deep py-20 text-sage">
        <div className={clsx(container, "grid gap-12 lg:grid-cols-2")}>
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-sage/70">Eerlijk is eerlijk</p>
            <h2 id="niet-titel" className="mt-3 font-display text-3xl font-extrabold leading-[1.05] text-white sm:text-4xl">
              Wat je bij ons niet vindt
            </h2>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-sage/90">
              Consumentenorganisaties waarschuwen terecht voor dure noodpakketten vol spullen die niemand gebruikt. Daar willen
              we het tegenovergestelde van zijn.
            </p>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2">
            {[
              ["Geen gadgets", "Geen messen, kompassen of vuurstarters. Alleen wat je thuis echt gebruikt."],
              ["Geen bangmakerij", "Geen aftellers of rampscenario's. Gewoon goed voorbereid zijn."],
              ["Geen nepkorting", "Geen doorgestreepte fantasieprijzen. Wat je ziet, betaal je."],
              ["Wel wat mensen vergeten", "Noodtoilet, documentenmap en geldenvelop zitten er standaard in."],
            ].map(([title, text]) => (
              <li key={title} className="bg-pine-deep p-6">
                <h3 className="font-display text-lg font-extrabold text-white">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-sage/85">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CO-VEILIGHEID */}
      <section aria-labelledby="co-titel" className="py-20">
        <div className={clsx(container, "grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center")}>
          <SectionHeading
            id="co-titel"
            eyebrow="Koken zonder gas of stroom"
            title="Lees dit voordat je het gasstel aansteekt"
            intro={`In ${stoveLevelNames()} zit een mobiel gasstel, geleverd zonder gascassettes, en een CO-melder. Daar hoort een duidelijke waarschuwing bij.`}
          />
          <CoWarning />
        </div>
      </section>

      {/* ABONNEMENT */}
      <section aria-labelledby="vers-titel" className="pb-20">
        <div className={container}>
          <div className="grid gap-8 rounded-3xl bg-lamp-soft p-7 sm:p-10 md:grid-cols-[auto_1fr_auto] md:items-center">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-lamp text-ink">
              <RefreshCw className="size-7" aria-hidden="true" />
            </span>
            <div>
              <h2 id="vers-titel" className="font-display text-2xl font-extrabold sm:text-3xl">
                Altijd vers: wij houden de houdbaarheid bij
              </h2>
              <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-ink/80">
                De overheid raadt aan je voorraad elke 6 maanden na te lopen. Wij sturen je een seintje en vervangen water,
                eten en batterijen voordat ze verlopen.
              </p>
            </div>
            <Link href="/abonnement" className={buttonClass("primary", "md:self-center")}>
              Zo werkt het <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* REVIEWS (eerlijke placeholder) */}
      <section aria-labelledby="reviews-titel" className="border-t border-line py-20">
        <div className={clsx(container, "grid gap-8 md:grid-cols-[1fr_1fr] md:items-center")}>
          <SectionHeading
            id="reviews-titel"
            eyebrow="Ervaringen"
            title="Nog geen reviews, en die gaan we ook niet verzinnen"
            intro={`${site.name} is net begonnen. Zodra de eerste pakketten zijn bezorgd, vind je hier echte beoordelingen van klanten. Ook de kritische.`}
          />
          <div className="rounded-2xl border-2 border-dashed border-line p-8 text-center">
            <p className="font-mono text-sm text-muted">Hier komen straks geverifieerde reviews</p>
            <p className="mt-2 text-[15px] text-ink/70">Heb je al besteld? We sturen je na levering een korte vragenlijst.</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-titel" className="py-20">
        <div className={clsx(container, "grid gap-10 lg:grid-cols-[0.8fr_1.2fr]")}>
          <div>
            <SectionHeading id="faq-titel" eyebrow="Vragen" title="Wat mensen ons vragen" />
            <Link href="/faq" className={buttonClass("ghost", "mt-6")}>
              Alle vragen <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <FaqList items={faq.slice(0, 5)} />
        </div>
      </section>

      {/* CTA */}
      <section className="pb-4">
        <div className={container}>
          <div className="rounded-3xl bg-pine px-6 py-14 text-center text-white sm:px-12">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold leading-[1.05] sm:text-5xl">
              Begin met wat je al hebt
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-sage">
              Kies een niveau, vink weg wat er al in je kast ligt en voeg toe wat je mist.
            </p>
            <Link href="/samenstellen" className={buttonClass("lamp", "mt-8")}>
              Bouw je eigen pakket <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
