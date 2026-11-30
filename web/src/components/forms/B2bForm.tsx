"use client";

import { useState, type FormEvent } from "react";
import { CircleCheck, LoaderCircle, Send, TriangleAlert } from "lucide-react";
import { site } from "@/config/site";
import { buttonClass, inputClass } from "@/components/ui/styles";

type Fields = { company: string; name: string; email: string; phone: string; employees: string; message: string; website: string };
type Errors = Partial<Record<keyof Fields | "form", string>>;

const initial: Fields = { company: "", name: "", email: "", phone: "", employees: "", message: "", website: "" };

const sizes = ["1–10", "11–50", "51–250", "251–1000", "Meer dan 1000"];

export function B2bForm() {
  const [f, setF] = useState<Fields>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target.value;
    setF((prev) => ({ ...prev, [k]: value }));
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: undefined }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found: Errors = {};
    if (!f.company.trim()) found.company = "Vul de naam van je organisatie in.";
    if (!f.name.trim()) found.name = "Vul je naam in.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) found.email = "Vul een geldig e-mailadres in.";
    if (!f.employees) found.employees = "Kies een aantal.";
    if (!f.message.trim()) found.message = "Vertel kort wat je zoekt.";
    setErrors(found);
    if (Object.keys(found).length > 0) {
      document.getElementById(`b-${Object.keys(found)[0]}`)?.focus();
      return;
    }

    setState("sending");
    try {
      const res = await fetch("/api/b2b-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company: f.company.trim(),
          name: f.name.trim(),
          email: f.email.trim(),
          phone: f.phone.trim() || undefined,
          employees: f.employees,
          message: f.message.trim(),
          website: f.website || undefined,
        }),
      });
      if (res.status === 404 || res.status === 405) {
        setErrors({ form: `Het formulier werkt nog niet. Mail je aanvraag naar ${site.email}.` });
        setState("idle");
        return;
      }
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setErrors({ form: data?.error ?? `Versturen is niet gelukt. Probeer het opnieuw of mail naar ${site.email}.` });
        setState("idle");
        return;
      }
      setState("sent");
    } catch {
      setErrors({ form: "Geen verbinding met de server. Controleer je internetverbinding en probeer het opnieuw." });
      setState("idle");
    }
  }

  if (state === "sent") {
    return (
      <div role="status" className="rounded-2xl border-2 border-pine bg-surface p-8">
        <CircleCheck className="size-7 text-pine" aria-hidden="true" />
        <h2 className="mt-3 font-display text-2xl font-extrabold">Aanvraag ontvangen</h2>
        <p className="mt-2 text-[16px] leading-relaxed text-ink/85">
          Dank je, {f.name.split(" ")[0]}. We nemen zo snel mogelijk contact op met een voorstel.
        </p>
      </div>
    );
  }

  const err = (k: keyof Fields) =>
    errors[k] ? (
      <p id={`be-${k}`} className="mt-1 text-sm text-co">
        {errors[k]}
      </p>
    ) : null;
  const a11y = (k: keyof Fields) => ({
    id: `b-${k}`,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `be-${k}` : undefined,
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 rounded-2xl border-2 border-line bg-surface p-6 sm:grid-cols-2 sm:p-8">
      <div className="sm:col-span-2">
        <label htmlFor="b-company" className="block text-[15px] font-bold">Organisatie</label>
        <input {...a11y("company")} value={f.company} onChange={set("company")} autoComplete="organization" className={`${inputClass} mt-1.5`} />
        {err("company")}
      </div>
      <div>
        <label htmlFor="b-name" className="block text-[15px] font-bold">Je naam</label>
        <input {...a11y("name")} value={f.name} onChange={set("name")} autoComplete="name" className={`${inputClass} mt-1.5`} />
        {err("name")}
      </div>
      <div>
        <label htmlFor="b-email" className="block text-[15px] font-bold">E-mailadres</label>
        <input {...a11y("email")} type="email" value={f.email} onChange={set("email")} autoComplete="email" className={`${inputClass} mt-1.5`} />
        {err("email")}
      </div>
      <div>
        <label htmlFor="b-phone" className="block text-[15px] font-bold">
          Telefoon <span className="font-normal text-muted">(optioneel)</span>
        </label>
        <input {...a11y("phone")} type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" className={`${inputClass} mt-1.5`} />
      </div>
      <div>
        <label htmlFor="b-employees" className="block text-[15px] font-bold">Aantal medewerkers of bewoners</label>
        <select {...a11y("employees")} value={f.employees} onChange={set("employees")} className={`${inputClass} mt-1.5`}>
          <option value="">Kies…</option>
          {sizes.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        {err("employees")}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="b-message" className="block text-[15px] font-bold">Wat zoek je?</label>
        <textarea
          {...a11y("message")}
          rows={5}
          value={f.message}
          onChange={set("message")}
          placeholder="Bijvoorbeeld: 40 pakketten Basis 72 voor ons personeel, met ons logo op de tas."
          className={`${inputClass} mt-1.5`}
        />
        {err("message")}
      </div>
      {/* Honeypot tegen spam: onzichtbaar voor mensen. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="b-website">Website</label>
        <input id="b-website" tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} />
      </div>
      {errors.form && (
        <p role="alert" className="flex gap-2 rounded-lg border-2 border-co bg-co-soft p-3 text-sm sm:col-span-2">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-co" aria-hidden="true" />
          {errors.form}
        </p>
      )}
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "sending"} className={buttonClass("primary")}>
          {state === "sending" ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
          {state === "sending" ? "Versturen…" : "Offerte aanvragen"}
        </button>
        <p className="mt-3 text-xs text-muted">We gebruiken je gegevens alleen om je aanvraag te beantwoorden.</p>
      </div>
    </form>
  );
}
