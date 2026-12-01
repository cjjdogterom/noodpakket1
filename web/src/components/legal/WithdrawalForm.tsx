"use client";

import { useState, type FormEvent } from "react";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { buttonClass, inputClass } from "@/components/ui/styles";

/** Formulier achter de knop "Overeenkomst hier ontbinden". */
export function WithdrawalForm() {
  const [form, setForm] = useState({ orderNumber: "", email: "", name: "", scope: "alles", items: "", note: "", website: "" });
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [receivedAt, setReceivedAt] = useState<string | null>(null);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setError(null);
    try {
      const res = await fetch("/api/ontbinden", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, orderNumber: form.orderNumber.replace(/\D/g, "") }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string; receivedAt?: string } | null;
      if (!res.ok) {
        setError(data?.error ?? "Dat lukte niet. Probeer het opnieuw.");
        setState("idle");
        return;
      }
      setReceivedAt(data?.receivedAt ?? new Date().toISOString());
      setState("done");
    } catch {
      setError("Geen verbinding. Probeer het opnieuw.");
      setState("idle");
    }
  }

  if (state === "done") {
    const when = new Intl.DateTimeFormat("nl-NL", { dateStyle: "long", timeStyle: "short" }).format(new Date(receivedAt!));
    return (
      <div role="status" className="rounded-[20px] bg-sage p-6">
        <p className="flex items-center gap-2 text-lg font-semibold">
          <CircleCheck className="size-6 text-pine" aria-hidden="true" /> Je ontbinding is ontvangen
        </p>
        <p className="mt-2 text-[15px] leading-relaxed">
          Ontvangen op {when}. Je krijgt een bevestiging per e-mail. Stuur de producten binnen 14 dagen terug; hoe dat werkt staat op
          de retourpagina.
        </p>
      </div>
    );
  }

  const field = "mt-1.5 " + inputClass;
  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
      <input type="text" name="website" value={form.website} onChange={set("website")} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label className="text-[15px] font-medium">
        Bestelnummer
        <input required inputMode="numeric" value={form.orderNumber} onChange={set("orderNumber")} placeholder="Bijv. 10002" className={field} />
      </label>
      <label className="text-[15px] font-medium">
        E-mailadres van je bestelling
        <input required type="email" inputMode="email" autoComplete="email" value={form.email} onChange={set("email")} className={field} />
      </label>
      <label className="text-[15px] font-medium sm:col-span-2">
        Je naam
        <input required autoComplete="name" value={form.name} onChange={set("name")} className={field} />
      </label>
      <fieldset className="sm:col-span-2">
        <legend className="text-[15px] font-medium">Wat wil je ontbinden?</legend>
        <div className="mt-2 flex flex-wrap gap-4 text-[15px]">
          <label className="inline-flex min-h-11 items-center gap-2">
            <input type="radio" name="scope" value="alles" checked={form.scope === "alles"} onChange={set("scope")} /> De hele bestelling
          </label>
          <label className="inline-flex min-h-11 items-center gap-2">
            <input type="radio" name="scope" value="deel" checked={form.scope === "deel"} onChange={set("scope")} /> Een deel
          </label>
        </div>
      </fieldset>
      {form.scope === "deel" && (
        <label className="text-[15px] font-medium sm:col-span-2">
          Welke producten?
          <input value={form.items} onChange={set("items")} maxLength={500} className={field} />
        </label>
      )}
      <label className="text-[15px] font-medium sm:col-span-2">
        Toelichting <span className="font-normal text-muted">(optioneel, je hoeft geen reden te geven)</span>
        <textarea value={form.note} onChange={set("note")} maxLength={1000} rows={3} className={field} />
      </label>
      {error && (
        <p role="alert" className="text-sm text-co sm:col-span-2">
          {error}
        </p>
      )}
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "sending"} className={buttonClass("primary", "h-12")}>
          {state === "sending" && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
          Ontbinding bevestigen
        </button>
      </div>
    </form>
  );
}
