import type { Metadata } from "next";
import clsx from "clsx";
import { BellRing, CalendarCheck, PackageCheck } from "lucide-react";
import { subscriptionPlans } from "@/data/catalog";
import { formatEuro } from "@/components/catalog/lookup";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { container } from "@/components/ui/styles";

export const metadata: Metadata = {
  title: "Altijd vers: wij houden je noodpakket op orde",
  description:
    "Abonnement voor je noodpakket: we volgen de houdbaarheid, sturen elke 6 maanden een controlemail en vervangen water, eten en batterijen op tijd.",
};

const steps = [
  { icon: CalendarCheck, title: "Wij onthouden de datums", text: "We weten wat er in jouw pakket zit en wanneer het verloopt." },
  { icon: BellRing, title: "Elke 6 maanden een seintje", text: "Een korte mail met wat je kunt nalopen, precies zoals het advies van de overheid." },
  { icon: PackageCheck, title: "Vervanging op tijd", text: "Water, eten en batterijen die bijna verlopen, sturen we vervangend op." },
];

export default function AbonnementPage() {
  const yearly = subscriptionPlans.find((p) => p.id === "altijd-vers-jaar");
  const monthly = subscriptionPlans.find((p) => p.id === "altijd-vers-maand");
  const yearlySaving = yearly && monthly ? monthly.priceCents * 12 - yearly.priceCents : 0;

  return (
    <div className={clsx(container, "py-12 sm:py-16")}>
      <SectionHeading
        as="h1"
        eyebrow="Abonnement"
        title="Altijd vers"
        intro="Een noodpakket heb je pas als het nodig is. Dan wil je niet ontdekken dat het water over datum is. Wij houden het bij."
      />

      <ol className="mt-12 grid gap-8 md:grid-cols-3">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <li key={s.title} className="rounded-2xl border-2 border-line bg-surface p-6">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-sage text-pine">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-xl font-extrabold">{s.title}</h2>
              <p className="mt-2 text-[16px] leading-relaxed text-ink/80">{s.text}</p>
            </li>
          );
        })}
      </ol>

      <section aria-labelledby="plannen-titel" className="mt-16">
        <h2 id="plannen-titel" className="font-display text-2xl font-extrabold sm:text-3xl">
          Kies hoe je betaalt
        </h2>
        <p className="mt-2 text-[16px] text-ink/80">Het abonnement hoort bij een pakket van ons: bestel het samen met je pakket.</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {[monthly, yearly].map((plan) =>
            plan ? (
              <div
                key={plan.id}
                className={clsx(
                  "flex flex-col rounded-2xl border-2 bg-surface p-7",
                  plan.id === "altijd-vers-jaar" ? "border-pine" : "border-line",
                )}
              >
                <h3 className="font-display text-xl font-extrabold">{plan.id === "altijd-vers-jaar" ? "Per jaar" : "Per maand"}</h3>
                <p className="mt-3">
                  <span className="font-display text-4xl font-extrabold">{formatEuro(plan.priceCents)}</span>
                  <span className="text-muted"> {plan.id === "altijd-vers-jaar" ? "per jaar" : "per maand"}</span>
                </p>
                {plan.id === "altijd-vers-jaar" && yearlySaving > 0 && (
                  <p className="mt-2 text-sm text-pine">{formatEuro(yearlySaving)} minder dan 12 keer maandelijks</p>
                )}
                <AddToCartButton
                  line={{ type: "subscription", plan: plan.id }}
                  label="Voeg toe aan bestelling"
                  variant={plan.id === "altijd-vers-jaar" ? "primary" : "secondary"}
                  className="mt-6"
                />
              </div>
            ) : null,
          )}
        </div>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Je kunt maar één abonnement per bestelling afsluiten. De eerste termijn betaal je bij het afrekenen. Wat er precies wordt vervangen en hoe opzeggen werkt, staat in de
          algemene voorwaarden.
        </p>
      </section>
    </div>
  );
}
