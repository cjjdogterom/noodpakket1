import clsx from "clsx";
import { Banknote, Pill } from "lucide-react";

/** Wat de klant zelf nog regelt: dat kunnen (of mogen) we niet voor je inpakken. */
export function SelfTodo({ className, headingLevel = "h2" }: { className?: string; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;

  const items = [
    {
      icon: Banknote,
      title: "Contant geld",
      text: "Pinautomaten werken niet zonder stroom. Het advies is €70 per volwassene en €30 per kind, in kleine biljetten.",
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
        Twee dingen kunnen we niet voor je inpakken. Ze kosten weinig tot niets, maar maken veel verschil.
      </p>
      <ul className="mt-6 grid gap-6 md:grid-cols-2">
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
