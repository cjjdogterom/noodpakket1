import clsx from "clsx";
import { FileWarning } from "lucide-react";
import { container, eyebrow } from "@/components/ui/styles";

export function LegalPage({
  title,
  updated,
  concept = true,
  children,
}: {
  title: string;
  updated?: string;
  concept?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={clsx(container, "py-12 sm:py-16")}>
      <div className="max-w-3xl">
        <p className={eyebrow}>{updated ? `Laatst bijgewerkt: ${updated}` : "Informatie"}</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold sm:text-5xl">{title}</h1>
        {concept && (
          <p className="mt-6 flex gap-3 rounded-xl border-2 border-dashed border-lamp bg-lamp-soft p-4 text-[15px] leading-relaxed">
            <FileWarning className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            Conceptversie. Deze tekst wordt nog juridisch gecontroleerd en aangevuld met bedrijfsgegevens (KvK, btw-nummer,
            adres) voordat de winkel live gaat.
          </p>
        )}
        <div className="legal mt-10 space-y-4 text-[16px] leading-relaxed text-ink/90 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-extrabold [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">
          {children}
        </div>
      </div>
    </div>
  );
}
