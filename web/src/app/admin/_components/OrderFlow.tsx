import { Check } from "lucide-react";
import { completedStepIndex, FLOW_STEPS, orderStage, STAGE_LABEL } from "@/lib/orders/flow";
import { markOrderPacked, markOrderShipped, undoOrderStage } from "../actions";
import { ActionForm } from "./ActionForm";
import { card, formatDate, input } from "./ui";

/** Verwerking van één order: Betaald -> Ingepakt -> Verzonden, met de knop voor de volgende stap. */
export function OrderFlow({
  orderId,
  paymentStatus,
  fulfilmentStatus,
  paidAt,
  shippedAt,
  email,
}: {
  orderId: string;
  paymentStatus: string;
  fulfilmentStatus: string;
  paidAt: string | null;
  shippedAt: string | null;
  email: string;
}) {
  const stage = orderStage(paymentStatus, fulfilmentStatus);
  const done = completedStepIndex(stage);
  const dates = [paidAt, null, shippedAt];

  return (
    <section className={`${card} mb-4`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold">Verwerking</h2>
        <span className="text-sm text-muted">{STAGE_LABEL[stage]}</span>
      </div>

      <ol className="mt-4 grid grid-cols-3 gap-2">
        {FLOW_STEPS.map((s, i) => {
          const isDone = i <= done;
          const isNext = i === done + 1 && stage !== "open" && stage !== "canceled";
          return (
            <li key={s.stage} className="flex flex-col items-center text-center">
              <div className="flex w-full items-center">
                <span className={`h-0.5 flex-1 ${i === 0 ? "opacity-0" : isDone ? "bg-pine" : "bg-line"}`} />
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold ${
                    isDone ? "border-pine bg-pine text-white" : isNext ? "border-pine text-pine" : "border-line text-muted"
                  }`}
                >
                  {isDone ? <Check className="size-4" aria-hidden="true" /> : i + 1}
                </span>
                <span className={`h-0.5 flex-1 ${i === FLOW_STEPS.length - 1 ? "opacity-0" : i < done ? "bg-pine" : "bg-line"}`} />
              </div>
              <span className={`mt-2 text-sm font-semibold ${isDone ? "" : "text-muted"}`}>{s.label}</span>
              {isDone && dates[i] ? <span className="text-xs text-muted">{formatDate(dates[i], true)}</span> : null}
            </li>
          );
        })}
      </ol>

      {stage === "paid" ? (
        <ActionForm action={markOrderPacked} submitLabel="Markeer als ingepakt" className="mt-5">
          <input type="hidden" name="orderId" value={orderId} />
          <p className="mb-2 text-sm text-muted">Pak de order in volgens de pakbon hieronder en klik dan op de knop.</p>
        </ActionForm>
      ) : null}

      {stage === "packed" ? (
        <ActionForm action={markOrderShipped} submitLabel="Markeer als verzonden" className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
          <input type="hidden" name="orderId" value={orderId} />
          <label className="flex flex-col gap-1">
            Vervoerder
            <select name="carrier" defaultValue="PostNL" className={input}>
              <option>PostNL</option>
              <option>DHL</option>
              <option>DPD</option>
              <option>GLS</option>
              <option>bpost</option>
              <option value="">Anders / zelf bezorgd</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            Track &amp; trace-code <span className="text-muted">(optioneel)</span>
            <input name="trackingCode" className={input} placeholder="3SABCD123456789" />
          </label>
          <label className="flex flex-col gap-1 sm:col-span-2">
            Track &amp; trace-link <span className="text-muted">(optioneel, begint met https://)</span>
            <input name="trackingUrl" type="url" className={input} placeholder="https://jouw.postnl.nl/track-and-trace/..." />
          </label>
          <label className="flex items-center gap-2 sm:col-span-2">
            <input type="checkbox" name="sendMail" value="ja" defaultChecked /> Stuur de klant een verzendmail ({email})
          </label>
        </ActionForm>
      ) : null}

      {stage === "packed" || stage === "shipped" ? (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer text-muted">Per ongeluk geklikt? Zet een stap terug</summary>
          <ActionForm action={undoOrderStage} submitLabel="Eén stap terugzetten" className="mt-2">
            <input type="hidden" name="orderId" value={orderId} />
          </ActionForm>
        </details>
      ) : null}

      {stage === "open" ? <p className="mt-4 text-sm text-muted">Deze order is nog niet betaald. Je kunt hem pas inpakken als de betaling binnen is.</p> : null}
    </section>
  );
}
