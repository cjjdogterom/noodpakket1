import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, CalendarCheck, TriangleAlert } from "lucide-react";
import { addOns, bundles, products } from "@/data/catalog";
import { categoryMeta } from "@/components/catalog/categories";
import { bundlesContaining, categoryOrder, formatEuro, quantityIn } from "@/components/catalog/lookup";
import { isAddable } from "@/components/configurator/price";
import { configuratorHref } from "@/components/configurator/url";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buttonClass, container } from "@/components/ui/styles";
import type { Product } from "@/lib/types";

export const metadata: Metadata = {
  title: "Alle spullen in onze noodpakketten",
  description:
    "Alle spullen in de noodpakketten voor thuis: wat het is, waarom het erin zit, hoe lang het houdbaar is en in welk niveau (Basis, Lite, Pro, Max) het zit.",
};

function shelfLife(p: Product) {
  if (p.shelfLifeMonths === null) return "Niet bederfelijk";
  const years = p.shelfLifeMonths / 12;
  return `${years.toLocaleString("nl-NL")} jaar houdbaar`;
}

export default function SpullenPage() {
  const visible = products.filter((p) => p.priceCents > 0 || bundlesContaining(p.id).length);
  const groups = [...new Set(visible.map((p) => p.category))]
    .sort((a, b) => categoryOrder(a) - categoryOrder(b))
    .map((c) => [c, visible.filter((p) => p.category === c)] as const);

  return (
    <div className={clsx(container, "py-14 sm:py-20")}>
      <SectionHeading
        as="h1"
        eyebrow="Alle spullen"
        title="Wat zit er in onze pakketten?"
        intro="Elk item op één pagina: wat het is, waarom het erin zit, hoe lang het goed blijft en in welk niveau je het vindt. Alles is ook los toe te voegen aan je eigen pakket."
      />

      {/* Snel naar een onderwerp */}
      <nav aria-label="Onderwerpen" className="mt-10 flex flex-wrap gap-2">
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
                  const isCo = p.id === "kooktoestel-cartouche";
                  return (
                    <article
                      key={p.id}
                      id={p.id}
                      className="flex scroll-mt-24 flex-col rounded-2xl border-2 border-line bg-surface p-5 target:border-lamp"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="text-lg font-bold leading-snug">{p.name}</h3>
                        {p.priceCents > 0 ? (
                          <span className="shrink-0 font-mono text-sm text-muted">{formatEuro(p.priceCents)}</span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-[15px] text-muted">{p.description}</p>
                      <p className="mt-3 border-l-4 border-lamp pl-3 text-[15px] leading-relaxed">
                        <span className="font-bold">Waarom: </span>
                        {p.why}
                      </p>
                      {isCo ? (
                        <p className="mt-3 flex gap-2 rounded-lg bg-co-soft px-3 py-2 text-sm text-co">
                          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                          Geleverd zonder gascassettes. Alleen gebruiken bij een open raam: koolmonoxide is onzichtbaar en
                          reukloos.
                        </p>
                      ) : null}
                      <div className="mt-auto pt-4 text-sm">
                        <ul className="flex flex-wrap gap-1.5" aria-label={`In welke niveaus zit ${p.name}`}>
                          {bundles.map((b) => {
                            const q = quantityIn(b, p.id);
                            return (
                              <li key={b.slug}>
                                {q > 0 ? (
                                  <Link
                                    href={`/pakketten/${b.slug}#item-${p.id}`}
                                    className="inline-flex rounded-full bg-sage px-2.5 py-1 font-semibold text-pine-deep hover:bg-pine hover:text-white"
                                  >
                                    {q}× in {b.name}
                                  </Link>
                                ) : (
                                  <span className="inline-flex rounded-full border border-dashed border-line px-2.5 py-1 text-muted">
                                    <span className="sr-only">niet </span>
                                    <span aria-hidden="true">–&nbsp;</span>in {b.name}
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                          <span className="inline-flex items-center gap-1.5 text-muted">
                            <CalendarCheck className="size-3.5" aria-hidden="true" />
                            {shelfLife(p)}
                          </span>
                          {isAddable(p.id) && quantityIn(bundles[0], p.id) === 0 && (
                            <Link
                              href={configuratorHref({ slug: bundles[0].slug, extras: [{ productId: p.id, quantity: 1 }] })}
                              className="font-bold text-pine underline-offset-4 hover:underline"
                            >
                              Los toevoegen aan je pakket
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <section aria-labelledby="extra-titel" className="mt-16 rounded-2xl bg-sage p-6 sm:p-8">
        <h2 id="extra-titel" className="font-display text-2xl font-extrabold">
          Extra modules
        </h2>
        <p className="mt-1 text-[16px] text-ink/80">
          Elk pakket is voor 2 personen. Meer mensen in huis, een huisdier of een baby? Voeg het toe in de configurator.
        </p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {addOns.map((a) => (
            <li key={a.id} className="rounded-xl bg-surface p-4">
              <div className="flex justify-between gap-3 font-bold">
                {a.name} <span className="font-mono text-sm font-normal text-muted">{formatEuro(a.priceCents)}</span>
              </div>
              <p className="mt-1 text-sm text-muted">{a.description}</p>
            </li>
          ))}
        </ul>
        <Link href="/samenstellen" className={buttonClass("primary", "mt-6")}>
          Bouw je eigen pakket <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
