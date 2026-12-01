import type { Metadata } from "next";
import clsx from "clsx";
import { Building2, GraduationCap, HeartHandshake, House } from "lucide-react";
import { B2bForm } from "@/components/forms/B2bForm";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { container } from "@/components/ui/styles";

export const metadata: Metadata = {
  title: "Zakelijk: noodpakketten voor werkgevers, VvE's en scholen",
  description:
    "Noodpakketten voor je personeel, bewoners of leerlingen, voor als stroom en gas uitvallen. Op maat samengesteld en eventueel met je eigen logo.",
};

const audiences = [
  { icon: Building2, title: "Werkgevers", text: "Een attent en nuttig cadeau voor je personeel." },
  { icon: House, title: "VvE's en woningcorporaties", text: "Bewoners samen voorbereiden, per huishouden." },
  { icon: GraduationCap, title: "Scholen en kinderopvang", text: "Voorraad voor op locatie, afgestemd op het aantal kinderen." },
  { icon: HeartHandshake, title: "Zorginstellingen", text: "Aangevuld met wat jouw cliënten extra nodig hebben." },
];

export default function ZakelijkPage() {
  return (
    <div className={clsx(container, "pt-10 sm:pt-14")}>
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <SectionHeading
            as="h1"
                        title="Noodpakketten voor je hele organisatie"
            intro="Dezelfde eerlijke inhoud, in grotere aantallen. We stellen samen wat past, eventueel met je eigen logo."
          />
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
            {audiences.map((a) => {
              const Icon = a.icon;
              return (
                <li key={a.title} className="flex gap-3">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-sage text-pine">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-medium">{a.title}</h2>
                    <p className="mt-0.5 text-[15px] leading-relaxed text-ink/75">{a.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="lg:col-span-7">
          <B2bForm />
        </div>
      </div>
    </div>
  );
}
