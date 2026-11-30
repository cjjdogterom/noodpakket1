import type { Metadata } from "next";
import clsx from "clsx";
import { featuredBundle } from "@/components/catalog/featured";
import { isBundleSlug } from "@/components/catalog/lookup";
import { Configurator } from "@/components/configurator/Configurator";
import { decodeExtras } from "@/components/configurator/price";
import { DEFAULT_PERSONS, clampPersons } from "@/components/configurator/url";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { container } from "@/components/ui/styles";

export const metadata: Metadata = {
  title: "Bouw je eigen noodpakket",
  description:
    "Kies een startniveau, vink weg wat je al in huis hebt en voeg zelf spullen toe. De prijs van je noodpakket zie je direct.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

export default async function SamenstellenPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const pakketParam = one(sp.pakket);
  const pakket = pakketParam && isBundleSlug(pakketParam) ? pakketParam : featuredBundle().slug;
  const heb = (one(sp.heb) ?? "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 50);
  const extra = decodeExtras(one(sp.extra));
  const personenParam = one(sp.personen);
  const personen = personenParam ? clampPersons(Number(personenParam)) : DEFAULT_PERSONS;

  return (
    <div className={clsx(container, "py-12 sm:py-16")}>
      <SectionHeading
        as="h1"
        eyebrow="Zelf samenstellen"
        title="Bouw je eigen pakket"
        intro="Kies een startniveau en loop de paklijst door. Wat je al hebt, vink je weg. Wil je iets extra, bijvoorbeeld uit een hoger niveau? Voeg het toe. De prijs zie je meteen."
      />
      <Configurator
        key={`${pakket}|${heb.join(",")}|${one(sp.extra) ?? ""}|${personen}`}
        initialSlug={pakket}
        initialExcluded={heb}
        initialExtras={extra}
        initialPersons={personen}
      />
    </div>
  );
}
