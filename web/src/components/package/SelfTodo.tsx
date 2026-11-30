import clsx from "clsx";
import { Banknote, Droplets, Pill } from "lucide-react";
import { ruleFor } from "@/components/catalog/lookup";

/** Wat de klant zelf nog regelt: dat kunnen (of mogen) we niet voor je inpakken. */
export function SelfTodo({ className, headingLevel = "h2" }: { className?: string; headingLevel?: "h2" | "h3" }) {
  const hasJerrycan = !!ruleFor("jerrycan-10l");
  const hasMoneyEnvelope = !!ruleFor("documentenmap");
  const Heading = headingLevel;

  const items = [
    {
      icon: Droplets,
      title: "Kraanwater opslaan",
      text: hasJerrycan
        ? "Het advies is 3 liter per persoon per dag. Dreigt er een storing? Vul dan de opvouwbare jerrycan uit het pakket met kraanwater. Dat is gratis, en zo heb je het meeste water al binnen."
        : "Het advies is 3 liter per persoon per dag. Dreigt er een storing? Vul dan flessen en pannen met kraanwater. Dat is gratis, en zo heb je het meeste water al binnen.",
    },
    {
      icon: Banknote,
      title: "Contant geld",
      text: `Pinautomaten werken niet zonder stroom. Het advies is €70 per volwassene en €30 per kind, in kleine biljetten.${
        hasMoneyEnvelope ? " Er zit een geldenvelop in de documentenmap." : ""
      }`,
    },
    {
      icon: Pill,
      title: "Eigen medicijnen",
      text: "Leg medicijnen voor minstens 3 dagen bij het pakket, met een kopie van je recepten of medicijnpaspoort.",
    },
  ];

  return (
    <div className={clsx("rounded-2xl bg-sage p-6 sm:p-8", className)}>
      <Heading className="font-display text-2xl font-extrabold">Wat je zelf nog doet</Heading>
      <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-ink/80">
        Drie dingen kunnen we niet voor je inpakken. Ze kosten weinig tot niets, maar maken veel verschil.
      </p>
      <ul className="mt-6 grid gap-6 md:grid-cols-3">
        {items.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-3">
            <Icon className="mt-0.5 size-5 shrink-0 text-pine" aria-hidden="true" />
            <p className="text-[16px] leading-relaxed">
              <strong>{title}.</strong> {text}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
