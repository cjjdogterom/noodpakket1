import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, CalendarCheck, Package, ShoppingBag, TriangleAlert } from "lucide-react";
import { products } from "@/data/catalog";
import { categoryMeta } from "@/components/catalog/categories";
import { STOVE_ID, categoryOrder, findUpsell, formatEuro, pkg, ruleFor, ruleLabel } from "@/components/catalog/lookup";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buttonClass, container } from "@/components/ui/styles";
import type { Product } from "@/lib/types";

export const metadata: Metadata = {
  title: "Alle spullen in het noodpakket",
  description:
    "Alle spullen van het noodpakket voor thuis: wat het is, waarom het erin zit, hoe lang het houdbaar is, hoeveel je krijgt per persoon of per huishouden, en welke extra's je bij de kassa kunt toevoegen.",
};

function shelfLife(p: Product) {
  if (p.shelfLifeMonths === null) return "Niet bederfelijk";
  const years = p.shelfLifeMonths / 12;
  return `${years.toLocaleString("nl-NL")} jaar houdbaar`;
}

export default function SpullenPage() {
  const groups = [...new Set(products.map((p) => p.category))]
    .sort((a, b) => categoryOrder(a) - categoryOrder(b))
    .map((c) => [c, products.filter((p) => p.category === c)] as const);

  return (
    <div className={clsx(container, "py-14 sm:py-20")}>
      <SectionHeading
        as="h1"
        eyebrow="Alle spullen"
        title="Wat zit er in het noodpakket?"
        intro={
          <>
            Elk item op één pagina: wat het is, waarom het erin zit en hoe lang het goed blijft. Bij elk item zie je of het
            in het pakket zit (per persoon of één keer per huishouden), of dat je het als extra bij de kassa kunt toevoegen.
          </>
        }
      />

      <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-flex shrink-0 whitespace-nowrap rounded-full bg-sage px-2.5 py-1 font-semibold text-pine-deep">
            In het pakket
          </span>
          zit erin, aantal schaalt mee met het aantal personen
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-flex shrink-0 whitespace-nowrap rounded-full bg-lamp-soft px-2.5 py-1 font-semibold">
            Extra bij de kassa
          </span>
          los toe te voegen in je winkelwagen
        </span>
      </p>

      {/* Snel naar een onderwerp */}
      <nav aria-label="Onderwerpen" className="mt-8 flex flex-wrap gap-2">
        {groups.map(([category, list]) => {
          const meta = categoryMeta[category];
          const Icon = meta.icon;
          return (
            <a
              key={category}
              href={`#cat-${category}`}
              className="inline-flex items-center gap-2 rounded-full border-2 border-line bg-surface px-3.5 py-1.5 text-sm font-semibold hover:border-pine hover:text-pine"
            >
              <Icon className="size-4 text-pine" aria-hidden="true" />
              {meta.label}
              <span className="font-mono text-xs text-muted">{list.length}</span>
            </a>
          );
        })}
      </nav>

      <div className="mt-12 space-y-14">
        {groups.map(([category, list]) => {
          const meta = categoryMeta[category];
          const Icon = meta.icon;
          return (
            <section key={category} id={`cat-${category}`} aria-labelledby={`h-${category}`} className="scroll-mt-24">
              <h2 id={`h-${category}`} className="flex items-center gap-3 font-display text-2xl font-extrabold">
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-sage text-pine">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {meta.label}
              </h2>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {list.map((p) => {
                  const rule = ruleFor(p.id);
                  const upsell = rule ? undefined : findUpsell(p.id);
                  return (
                    <article
                      key={p.id}
                      id={p.id}
                      className="flex scroll-mt-24 flex-col rounded-2xl border-2 border-line bg-surface p-5 target:border-lamp"
                    >
                      <h3 className="text-lg font-bold leading-snug">{p.name}</h3>
                      <p className="mt-1 text-[15px] text-muted">{p.description}</p>
                      <p className="mt-3 border-l-4 border-lamp pl-3 text-[15px] leading-relaxed">
                        <span className="font-bold">Waarom: </span>
                        {p.why}
                      </p>
                      {p.id === STOVE_ID && (
                        <p className="mt-3 flex gap-2 rounded-lg bg-co-soft px-3 py-2 text-sm text-co">
                          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                          Geleverd zonder gascassettes. Alleen gebruiken buiten of bij een wijd open raam: koolmonoxide is
                          onzichtbaar en reukloos.
                        </p>
                      )}
                      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 text-sm">
                        {rule ? (
                          <Link
                            href={`/pakket#item-${p.id}`}
                            className="inline-flex items-center gap-1.5 rounded-full bg-sage px-2.5 py-1 font-semibold text-pine-deep hover:bg-pine hover:text-white"
                          >
                            <Package className="size-3.5" aria-hidden="true" />
                            In het pakket: {ruleLabel(rule)}
                          </Link>
                        ) : upsell ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-lamp-soft px-2.5 py-1 font-semibold">
                            <ShoppingBag className="size-3.5" aria-hidden="true" />
                            Extra bij de kassa · {formatEuro(p.priceCents)}
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full border border-dashed border-line px-2.5 py-1 text-muted">
                            Nu niet te bestellen
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 text-muted">
                          <CalendarCheck className="size-3.5" aria-hidden="true" />
                          {shelfLife(p)}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <section aria-labelledby="pakket-cta" className="mt-16 rounded-2xl bg-sage p-6 sm:p-8">
        <h2 id="pakket-cta" className="font-display text-2xl font-extrabold">
          Eén pakket, voor jouw huishouden
        </h2>
        <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-ink/80">
          Kies voor hoeveel personen ({pkg.minPersons} tot {pkg.maxPersons}) en zie precies wat erin zit. De extra&apos;s
          voeg je toe in je winkelwagen.
        </p>
        <Link href="/pakket" className={buttonClass("primary", "mt-6")}>
          Naar het noodpakket <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
