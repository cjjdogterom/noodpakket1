import Link from "next/link";
import { BookOpen, Calculator, Code2, Megaphone, Truck, type LucideIcon } from "lucide-react";
import data from "@/data/admin/docs.generated.json";
import { formatDate, PageTitle } from "../_components/ui";

export const metadata = { title: "Documenten" };

const CATEGORY_ORDER: Array<{ name: string; icon: LucideIcon; intro: string }> = [
  { name: "Start", icon: BookOpen, intro: "Begin hier." },
  { name: "Strategie", icon: Calculator, intro: "Wat verkopen we, voor welke prijs, en hoe draait het automatisch?" },
  { name: "Inkoop", icon: Truck, intro: "Waar kopen we in, voor hoeveel, en welke offertes moeten nog de deur uit?" },
  { name: "Techniek", icon: Code2, intro: "Hoe zet je de site live en wat hebben de agents gebouwd?" },
  { name: "Marketing", icon: Megaphone, intro: "Ontwerp, flyers en uitbreidingen." },
  { name: "Overig", icon: BookOpen, intro: "" },
];

export default function AdminDocumenten() {
  return (
    <>
      <PageTitle sub={<>Alle onderzoeken, plannen en handleidingen. Laatst gesynchroniseerd: {formatDate(data.generatedAt, true)}.</>}>
        Documenten ({data.docs.length})
      </PageTitle>
      <div className="space-y-10">
        {CATEGORY_ORDER.map(({ name, icon: Icon, intro }) => {
          const docs = data.docs.filter((d) => d.category === name);
          if (!docs.length) return null;
          return (
            <section key={name}>
              <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                <Icon aria-hidden className="size-5 text-pine" /> {name}
              </h2>
              {intro ? <p className="mb-4 mt-1 text-sm text-muted">{intro}</p> : null}
              <div className="grid gap-3 md:grid-cols-2">
                {docs.map((d) => (
                  <Link
                    key={d.slug}
                    href={`/admin/documenten/${d.slug}`}
                    className="group flex flex-col rounded-xl border border-line bg-surface p-4 transition hover:border-pine"
                  >
                    <span className="font-semibold group-hover:text-pine">{d.title}</span>
                    <span className="mt-1.5 line-clamp-3 text-sm text-muted">{d.summary}</span>
                    <span className="mt-auto pt-3 font-mono text-[11px] text-muted">{d.file}</span>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
