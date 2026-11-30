import clsx from "clsx";
import { TriangleAlert } from "lucide-react";
import { CO_ALARM_ID, availability } from "@/components/catalog/lookup";

/** Prominente koolmonoxide-waarschuwing bij alles met een gasstel. */
export function CoWarning({ className, compact = false }: { className?: string; compact?: boolean }) {
  const coAlarm = availability(CO_ALARM_ID);
  return (
    <aside
      role="note"
      aria-label="Veiligheidswaarschuwing koolmonoxide"
      className={clsx("rounded-2xl border-2 border-co bg-co-soft text-ink", compact ? "p-4" : "p-5 sm:p-7", className)}
    >
      <div className="flex gap-4">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-co text-white">
          <TriangleAlert className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-display text-lg font-extrabold leading-tight text-co sm:text-xl">
            Koolmonoxide: kook nooit binnen met een dicht raam
          </p>
          <p className="mt-2 text-[15px] leading-relaxed">
            Een gasstel maakt koolmonoxide (CO). Dat ruik en zie je niet, en het kan dodelijk zijn. Gebruik het gasstel
            daarom alleen buiten of bij een wijd open raam, nooit in een kleine dichte ruimte en nooit als verwarming.
          </p>
          {!compact && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px] leading-relaxed">
              <li>Hoofdpijn, duizelig of misselijk? Zet het toestel uit, ga naar buiten en bel bij twijfel 112.</li>
              <li>
                Een CO-melder geeft een alarm voordat je klachten krijgt. Hang hem op in de ruimte waar je kookt.
                {coAlarm === "pakket" && " Die zit in het pakket."}
                {coAlarm === "extra" && " Die kun je bij de kassa als extra toevoegen."}
              </li>
              <li>Bij het gasstel zit een veiligheidskaart met deze regels.</li>
            </ul>
          )}
        </div>
      </div>
    </aside>
  );
}
