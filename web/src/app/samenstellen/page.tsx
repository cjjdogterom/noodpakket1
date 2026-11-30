import type { Metadata } from "next";
import clsx from "clsx";
import { isBundleSlug } from "@/components/catalog/lookup";
import { Configurator } from "@/components/configurator/Configurator";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { container } from "@/components/ui/styles";
import type { BundleSlug } from "@/lib/types";

export const metadata: Metadata = {
  title: "Heb je al? Stel je noodpakket samen",
  description:
    "Vink aan wat je al in huis hebt en betaal alleen voor wat je nog mist. De prijs van je noodpakket zakt per item mee.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function SamenstellenPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const pakket = typeof sp.pakket === "string" && isBundleSlug(sp.pakket) ? sp.pakket : ("gezin-72" as BundleSlug);
  const heb = typeof sp.heb === "string" ? sp.heb.split(",").filter(Boolean).slice(0, 50) : [];

  return (
    <div className={clsx(container, "py-12 sm:py-16")}>
      <SectionHeading
        as="h1"
        eyebrow="Heb je al?"
        title="Vink aan wat je al in huis hebt"
        intro="Kies een pakket en loop de paklijst door. Wat je al hebt, laten we weg. Bij elk item staat waarom het erin zit, zodat je zelf kunt kiezen."
      />
      <Configurator key={`${pakket}:${heb.join(",")}`} initialSlug={pakket} initialExcluded={heb} />
    </div>
  );
}
