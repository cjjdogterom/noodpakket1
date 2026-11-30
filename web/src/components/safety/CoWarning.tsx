import clsx from "clsx";
import { TriangleAlert } from "lucide-react";
import { CO_ALARM_ID, availability } from "@/components/catalog/lookup";

/** Korte veiligheidsregel bij het gasstel. */
export function StoveNote({ className, size = "md" }: { className?: string; size?: "sm" | "md" }) {
  return (
    <p
      className={clsx(
        "flex gap-2 rounded-xl bg-co-soft text-co",
        size === "sm" ? "px-2.5 py-1.5 text-xs leading-snug" : "px-3 py-2 text-sm leading-snug",
        className,
      )}
    >
      <TriangleAlert className={clsx("shrink-0", size === "sm" ? "mt-px size-3.5" : "mt-0.5 size-4")} aria-hidden="true" />
      <span>
        <strong className="font-semibold">Koolmonoxide:</strong> alleen buiten of bij een wijd open raam, nooit als verwarming.
      </span>
    </p>
  );
}

/** Duidelijke koolmonoxide-waarschuwing bij alles met een gasstel. */
export function CoWarning({ className, compact = false }: { className?: string; compact?: boolean }) {
  const coAlarm = availability(CO_ALARM_ID);
  return (
    <aside
      role="note"
      aria-label="Veiligheidswaarschuwing koolmonoxide"
      className={clsx("rounded-[20px] border border-co/25 bg-co-soft text-ink", compact ? "p-4" : "p-6 sm:p-8", className)}
    >
      <div className="flex gap-4">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-co text-white">
          <TriangleAlert className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-lg font-semibold leading-tight text-co">Koolmonoxide: kook nooit binnen met een dicht raam</p>
          <p className="mt-2 text-[15px] leading-relaxed">
            Een gasstel maakt koolmonoxide (CO). Dat ruik en zie je niet, en het kan dodelijk zijn. Gebruik het gasstel
            daarom alleen buiten of bij een wijd open raam, nooit in een kleine dichte ruimte en nooit als verwarming.
          </p>
          {!compact && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px] leading-relaxed">
              <li>Hoofdpijn, duizelig of misselijk? Zet het gasstel uit, ga naar buiten en bel bij twijfel 112.</li>
              {coAlarm && (
                <li>
                  Een koolmonoxidemelder waarschuwt op tijd.
                  {coAlarm === "pakket" ? " Die zit in het pakket." : " Die kun je bij de kassa als extra toevoegen."}
                </li>
              )}
              <li>Bij het gasstel zit een veiligheidskaart met deze regels.</li>
            </ul>
          )}
        </div>
      </div>
    </aside>
  );
}
