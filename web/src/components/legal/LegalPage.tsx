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
    <div className={clsx(container, "pt-10 sm:pt-14")}>
      <div className="mx-auto max-w-2xl">
        <p className={eyebrow}>{updated ? `Laatst bijgewerkt: ${updated}` : "Informatie"}</p>
        <h1 className="mt-3 text-[2.5rem] font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl">{title}</h1>
        {concept && (
          <p className="mt-8 flex gap-3 rounded-[16px] bg-lamp-soft p-4 text-[15px] leading-relaxed">
            <FileWarning className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            Conceptversie. Deze tekst wordt nog juridisch gecontroleerd en aangevuld met bedrijfsgegevens (KvK, btw-nummer,
            adres) voordat de winkel live gaat.
          </p>
        )}
        <div className="mt-10 space-y-4 text-[17px] leading-relaxed text-ink/85 [&_a]:text-pine [&_a]:underline [&_a]:underline-offset-4 [&_h2]:!mt-12 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-2">
          {children}
        </div>
      </div>
    </div>
  );
}
