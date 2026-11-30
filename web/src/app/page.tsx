import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, Check, CircleDashed, Minus } from "lucide-react";
import { categoryMeta } from "@/components/catalog/categories";
import {
  availability,
  findProduct,
  formatEuro,
  groupByCategory,
  packageLines,
  packagePrice,
  packageStats,
  ruleFor,
  shortName,
  upsellOffers,
} from "@/components/catalog/lookup";
import { FaqList } from "@/components/faq/FaqList";
import { faq } from "@/components/faq/faq-data";
import { FoodWaterNote } from "@/components/package/FoodWaterNote";
import { HeroSlip } from "@/components/package/HeroSlip";
import { SelfTodo } from "@/components/package/SelfTodo";
import { JsonLd } from "@/components/ui/JsonLd";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buttonClass, container, eyebrow } from "@/components/ui/styles";

/** Wat het pakket voor een adviesregel bevat, opgebouwd uit de pakketgegevens. */
function covered(productIds: string[]) {
  return productIds.flatMap((id) => {
    const rule = ruleFor(id);
    const p = findProduct(id);
    return rule && p ? [{ name: shortName(p) }] : [];
  });
}

type Ours = boolean | "deels";

type Note = { name: string };

function adviceRows(): Array<{ topic: string; amount: string; ours: Ours; notes: Note[] }> {
  const row = (topic: string, amount: string, ids: string[], partial = false) => {
    const notes = covered(ids);
    const asExtra = ids.some((id) => availability(id) === "extra");
    return {
      topic,
      amount,
      ours: (notes.length === 0 ? false : partial ? "deels" : true) as Ours,
      notes: [
        ...notes,
        ...(notes.length === 0 || partial
          ? [{ name: asExtra ? "Zelf regelen, of als extra bij de kassa" : "Zelf regelen" }]
          : []),
      ],
    };
  };
  return [
    row("Drinkwater", "3 L p.p. per dag", ["water-pakje-500", "jerrycan-10l", "waterzuivering-tabletten"], true),
    row("Eten zonder koken", "voor 3 dagen", ["noodrantsoen-3600", "maaltijd-gevriesdroogd"]),
    row("Licht en batterijen", "zaklamp + reserve", ["led-lantaarn", "hoofdlamp-led", "kaarsen-aansteker", "batterijen-set"]),
    row("Radio op batterij of slinger", "1 radio", ["noodradio-slinger"]),
    row("EHBO-set", "1 set", ["ehbo-compact"]),
    row("Warmte", "dekens, warme kleding", ["nooddeken", "fleece-deken"]),
    row("Toilet zonder water", "voor 3 dagen", ["noodtoilet-zakken"]),
    row("Kopie belangrijke papieren", "1 map", ["documentenmap"]),
    { topic: "Contant geld", amount: "€70 p.p., €30 per kind", ours: false, notes: [{ name: "Zelf regelen, zie hieronder" }] },
    { topic: "Eigen medicijnen", amount: "minstens 3 dagen", ours: false, notes: [{ name: "Zelf regelen, zie hieronder" }] },
  ];
}

export default function HomePage() {
  const groups = groupByCategory(packageLines());
  const stats = packageStats();
  const price = packagePrice();
  const advice = adviceRows();
  const offers = upsellOffers();

  const steps = [
    {
      title: "Samen de avond door",
      text: "Kaartspellen, een gezelschapsspel, een puzzelboek en een kleurboek. Geen tv of internet nodig.",
    },
    {
      title: "Sfeervol licht en een warme maaltijd",
      text: "Een oplaadbare lantaarn, een lichtsnoer en dekens, plus een gasstel met 3 butaan-gascassettes.",
    },
    {
      title: "Eten en water: jouw keuze",
      text: offers.length
        ? "Die zitten er bewust niet in: je koopt ze goedkoper zelf. Liever kant-en-klaar? Voeg ze toe bij de kassa."
        : "Die zitten er bewust niet in: je koopt ze goedkoper zelf in de supermarkt.",
    },
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.slice(0, 5).map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-line">
        <div className={clsx(container, "grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:py-20")}>
          <div>
            <p className={eyebrow}>Voor thuis, bij stroom- en gasuitval</p>
            <h1 className="mt-4 font-display text-[2.5rem] font-extrabold leading-[0.98] text-ink sm:text-6xl lg:text-[4.1rem]">
              Gezellig thuis, ook{" "}
              <span className="relative whitespace-nowrap">
                zonder stroom.
                <svg className="absolute -bottom-2 left-0 h-3 w-full text-lamp" viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 8 C 30 2, 60 2, 118 7" stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink/80 sm:text-xl">
              Valt de stroom of het gas uit? Dan kom je samen de avond door met spellen, sfeervol licht en een warme maaltijd
              van het gasstel. Eén pakket voor je hele huishouden, met één prijs. Eten en water koop je zelf, of voeg je toe
              bij de kassa.
            </p>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-ink/80">
              {["Spellen en sfeervol licht", "Gasstel met 3 cassettes", "14 dagen bedenktijd"].map((t) => (
                <li key={t} className="inline-flex items-center gap-2">
                  <Check className="size-4 text-pine" aria-hidden="true" /> {t}
                </li>
              ))}
            </ul>
            <div className="mt-6 hidden sm:block">
              <Link href="#waarom-72-uur" className={buttonClass("ghost")}>
                Waarom 72 uur? <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="lg:pl-2">
            <HeroSlip />
          </div>
        </div>
      </section>

      {/* EEN PAKKET */}
      <section aria-labelledby="een-titel" className="py-20">
        <div className={container}>
          <SectionHeading
            id="een-titel"
            eyebrow="Zo werkt het"
            title="Eén pakket voor je huishouden"
            intro="Geen varianten om uit te kiezen en geen survivalspullen die je nooit gebruikt. Eén samenstelling, voor comfort en gezelligheid als stroom en gas uitvallen."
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
        </div>
      </section>

      {/* WAT ERIN ZIT */}
      <section aria-labelledby="inhoud-titel" className="border-y border-line bg-sage/60 py-20">
        <div className={container}>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              id="inhoud-titel"
              eyebrow="Wat erin zit"
              title="Het pakket"
              intro={`${stats.pieces} spullen in ${stats.kinds} soorten, inclusief 3 butaan-gascassettes. Voor het hele pakket betaal je ${formatEuro(price)}.`}
            />
            <Link href="/pakket" className={buttonClass("ghost", "self-start md:self-auto")}>
              Per item: waarom het erin zit <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {groups.map(([category, list]) => {
              const meta = categoryMeta[category];
              const Icon = meta.icon;
              return (
                <section key={category} className="rounded-2xl border-2 border-line bg-surface p-4">
                  <h3 className="flex items-center gap-2 font-bold">
                    <span className="inline-flex size-7 items-center justify-center rounded-lg bg-sage text-pine">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    {meta.label}
                  </h3>
                  <ul className="mt-3 space-y-1.5 text-[15px]">
                    {list.map(({ product, quantity }) => (
                      <li key={product.id} className="flex gap-2">
                        <span className="w-8 shrink-0 text-right font-mono text-sm text-muted">{quantity}×</span>
                        <span className="min-w-0">{product.name}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      </section>

      {/* WAAROM 72 UUR / OVERHEIDSADVIES */}
      <section id="waarom-72-uur" aria-labelledby="waarom-titel" className="scroll-mt-20 py-20">
        <div className={clsx(container, "grid gap-12 lg:grid-cols-[0.85fr_1.15fr]")}>
          <div className="lg:sticky lg:top-24 lg:self-start">
            <SectionHeading
              id="waarom-titel"
              eyebrow="Het overheidsadvies"
              title="Drie dagen zelf vooruit kunnen"
              intro={
                <>
                  <p>
                    Bij een grote storing van stroom, water of internet duurt het even voordat hulp overal is. De overheid vraagt
                    daarom aan ieder huishouden: zorg dat je 72 uur zelf vooruit kunt. Meestal blijf je dan gewoon thuis.
                  </p>
                  <p className="mt-4">
                    Dat is geen reden voor paniek, wel voor een doos in de kast. Hiernaast zie je eerlijk wat ons pakket dekt en wat je zelf regelt.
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
              <caption className="sr-only">Officieel advies en wat het pakket daarvan dekt</caption>
              <thead>
                <tr className="border-b-2 border-ink font-mono text-xs uppercase tracking-wider text-muted">
                  <th scope="col" className="py-2 pr-3 font-medium">Advies</th>
                  <th scope="col" className="hidden py-2 pr-3 font-medium sm:table-cell">Hoeveel</th>
                  <th scope="col" className="py-2 font-medium">In het pakket</th>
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
                        <ul className={row.ours === false ? "text-muted" : ""}>
                          {row.notes.map((n) => (
                            <li key={n.name} className="leading-snug [&+li]:mt-1">
                              {n.name}
                            </li>
                          ))}
                        </ul>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ZELF DOEN */}
      <section aria-label="Wat je zelf nog doet" className="pb-20">
        <div className={clsx(container, "space-y-8")}>
          <FoodWaterNote />
          <SelfTodo />
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-titel" className="border-t border-line py-20">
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
              Eén keer regelen, dan ligt het klaar
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-sage">
              Eén pakket voor je hele huishouden, {formatEuro(price)} incl. btw. Bij elk item staat waarom het erin zit.
            </p>
            <Link href="/pakket" className={buttonClass("lamp", "mt-8")}>
              Bekijk het pakket <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
