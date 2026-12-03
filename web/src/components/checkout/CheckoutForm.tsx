"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Lock, LoaderCircle, TriangleAlert, X } from "lucide-react";
import { site } from "@/config/site";
import { formatEuro } from "@/components/catalog/lookup";
import { priceCart } from "@/components/cart/pricing";
import { UpsellCompact } from "@/components/cart/Upsells";
import { AddressSearch, type PickedAddress } from "@/components/checkout/AddressSearch";
import { trackStep } from "@/lib/analytics/track";
import { PackageImage, ProductImage } from "@/components/product/ProductImage";
import { useCart } from "@/hooks/useCart";
import { buttonClass, inputClass } from "@/components/ui/styles";
import type { DiscountCheckResponse } from "@/app/api/discount/route";
import type { CheckoutRequest, CheckoutResponse } from "@/lib/types";

type Customer = CheckoutRequest["customer"];
type FieldErrors = Partial<Record<keyof Customer | "form", string>>;

const emptyCustomer: Customer = {
  email: "",
  firstName: "",
  lastName: "",
  phone: "",
  street: "",
  houseNumber: "",
  postalCode: "",
  city: "",
  country: "NL",
};

function validate(c: Customer): FieldErrors {
  const e: FieldErrors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) e.email = "Vul een geldig e-mailadres in.";
  if (!c.firstName.trim()) e.firstName = "Vul je voornaam in.";
  if (!c.lastName.trim()) e.lastName = "Vul je achternaam in.";
  if (!c.street.trim()) e.street = "Vul je straat in.";
  if (!c.houseNumber.trim()) e.houseNumber = "Vul je huisnummer in.";
  if (!c.city.trim()) e.city = "Vul je woonplaats in.";
  const pc = c.postalCode.replace(/\s+/g, "").toUpperCase();
  const pcOk = c.country === "NL" ? /^[1-9][0-9]{3}[A-Z]{2}$/.test(pc) : /^[1-9][0-9]{3}$/.test(pc);
  if (!pcOk) e.postalCode = c.country === "NL" ? "Gebruik het formaat 1234 AB." : "Gebruik 4 cijfers, bijvoorbeeld 2000.";
  return e;
}

/** Zet foutpaden van de server ("customer.postalCode") om naar veldfouten. */
function serverIssuesToErrors(issues: unknown): FieldErrors {
  const out: FieldErrors = {};
  if (!Array.isArray(issues)) return out;
  for (const issue of issues) {
    if (!issue || typeof issue !== "object") continue;
    const { path, message } = issue as { path?: unknown; message?: unknown };
    if (typeof path !== "string" || typeof message !== "string") continue;
    const field = path.startsWith("customer.") ? (path.slice("customer.".length) as keyof Customer) : undefined;
    if (field && field in emptyCustomer) out[field] = message;
    else out.form = message;
  }
  return out;
}

export function CheckoutForm() {
  const { lines, ready, packageLine, toCheckoutLines } = useCart();
  const [customer, setCustomer] = useState<Customer>(emptyCustomer);
  const [discountCode, setDiscountCode] = useState("");
  const [applied, setApplied] = useState<DiscountCheckResponse | null>(null);
  const [discountError, setDiscountError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  /** Laat de server de code controleren en de korting voor deze winkelwagen uitrekenen. */
  const applyDiscount = useCallback(
    async (code: string) => {
      const trimmed = code.trim();
      if (!trimmed) {
        setDiscountError("Vul eerst een kortingscode in.");
        return;
      }
      setChecking(true);
      setDiscountError(null);
      try {
        const res = await fetch("/api/discount", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: trimmed, lines: toCheckoutLines() }),
        });
        const data = (await res.json().catch(() => null)) as (DiscountCheckResponse & { error?: string }) | null;
        if (!res.ok || !data || typeof data.discountCents !== "number") {
          setApplied(null);
          setDiscountError(data?.error ?? "Deze kortingscode kon niet worden gecontroleerd.");
          return;
        }
        setApplied(data);
        setDiscountCode(data.code);
      } catch {
        setApplied(null);
        setDiscountError("Geen verbinding. Probeer het opnieuw.");
      } finally {
        setChecking(false);
      }
    },
    [toCheckoutLines],
  );

  // Terug van de betaalpagina (browser-cache): de knop weer bruikbaar maken.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setSubmitting(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  // Verandert de winkelwagen (bijv. iets weggelaten), dan de korting opnieuw laten uitrekenen.
  const cartKey = JSON.stringify(lines);
  const lastCartKey = useRef(cartKey);
  useEffect(() => {
    if (lastCartKey.current === cartKey) return;
    lastCartKey.current = cartKey;
    if (applied) void applyDiscount(applied.code);
  }, [cartKey, applied, applyDiscount]);

  if (!ready) return <div className="mt-10 h-96 animate-pulse rounded-[20px] bg-tile" aria-label="Laden" />;

  if (lines.length === 0) {
    return (
      <div className="mt-10 rounded-[28px] bg-surface p-10 text-center">
        <p className="text-2xl font-semibold tracking-[-0.02em]">Er staat nog niets in je winkelwagen</p>
        <Link href="/pakket" className={buttonClass("primary", "mt-6")}>
          Naar het pakket
        </Link>
      </div>
    );
  }

  const { priced, oneTimeCents } = priceCart(lines);

  const set = (field: keyof Customer) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const value = e.target.value;
    setCustomer((c) => ({ ...c, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  function pickAddress(a: PickedAddress) {
    setCustomer((c) => ({ ...c, ...a, postalCode: a.postalCode || c.postalCode }));
    setErrors((prev) => ({ ...prev, street: undefined, houseNumber: undefined, postalCode: undefined, city: undefined }));
    // Ontbreekt de postcode in de adresdatabase, zet de cursor er dan meteen in.
    if (!a.postalCode) setTimeout(() => document.getElementById("f-postalCode")?.focus(), 0);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    // Nooit twee keer versturen: een tweede klik zou een tweede bestelling en betaling maken.
    if (submitting) return;
    if (!packageLine) {
      setErrors({ form: "Het abonnement Altijd vers hoort bij het noodpakket. Voeg eerst het pakket toe in je winkelwagen." });
      return;
    }
    const found = validate(customer);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const first = Object.keys(found)[0];
      document.getElementById(`f-${first}`)?.focus();
      return;
    }

    const body: CheckoutRequest = {
      lines: toCheckoutLines(),
      customer: { ...customer, phone: customer.phone?.trim() || undefined },
      discountCode: applied?.code ?? (discountCode.trim() || undefined),
    };

    setSubmitting(true);
    let redirecting = false;
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.status === 404 || res.status === 405) {
        setErrors({ form: `Online betalen is nog niet beschikbaar. Probeer het later opnieuw of mail ons op ${site.email}.` });
        return;
      }

      const data: unknown = await res.json().catch(() => null);

      if (!res.ok) {
        const d = (data ?? {}) as { error?: unknown; message?: unknown; issues?: unknown; details?: unknown };
        // De API geeft validatiefouten terug als `details` (array met { path, message }).
        const fromIssues = serverIssuesToErrors(Array.isArray(d.details) ? d.details : d.issues);
        const message =
          (typeof d.error === "string" && d.error) ||
          (typeof d.message === "string" && d.message) ||
          "Je bestelling kon niet worden aangemaakt. Controleer je gegevens en probeer het opnieuw.";
        setErrors({ form: fromIssues.form ?? message, ...fromIssues });
        return;
      }

      const { checkoutUrl } = (data ?? {}) as Partial<CheckoutResponse>;
      if (typeof checkoutUrl !== "string" || !/^https?:\/\//.test(checkoutUrl)) {
        setErrors({ form: "We kregen geen betaallink terug. Probeer het over een paar minuten opnieuw." });
        return;
      }
      // Knop blijft uit tot de betaalpagina laadt.
      redirecting = true;
      trackStep("betaalknop");
      window.location.href = checkoutUrl;
    } catch {
      setErrors({ form: "Geen verbinding met de server. Controleer je internetverbinding en probeer het opnieuw." });
    } finally {
      if (!redirecting) setSubmitting(false);
    }
  }

  const field = (
    name: keyof Customer,
    label: string,
    opts: { type?: string; autoComplete?: string; optional?: boolean; inputMode?: "text" | "email" | "tel" | "numeric"; className?: string } = {},
  ) => (
    <div className={opts.className}>
      <label htmlFor={`f-${name}`} className="block text-[15px] font-medium">
        {label}
        {opts.optional && <span className="font-normal text-muted"> (optioneel)</span>}
      </label>
      <input
        id={`f-${name}`}
        name={name}
        type={opts.type ?? "text"}
        inputMode={opts.inputMode}
        autoComplete={opts.autoComplete}
        value={(customer[name] as string | undefined) ?? ""}
        onChange={set(name)}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `e-${name}` : undefined}
        required={!opts.optional}
        className={`${inputClass} mt-1.5`}
      />
      {errors[name] && (
        <p id={`e-${name}`} className="mt-1 text-sm text-co">
          {errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px] lg:items-start">
      <div className="space-y-10">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-5 text-xl font-semibold tracking-[-0.02em]">Contactgegevens</legend>
          {field("email", "E-mailadres", { type: "email", autoComplete: "email", inputMode: "email", className: "sm:col-span-2" })}
          {field("firstName", "Voornaam", { autoComplete: "given-name" })}
          {field("lastName", "Achternaam", { autoComplete: "family-name" })}
          {field("phone", "Telefoonnummer", { type: "tel", autoComplete: "tel", inputMode: "tel", optional: true, className: "sm:col-span-2" })}
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-6">
          <legend className="mb-5 text-xl font-semibold tracking-[-0.02em]">Bezorgadres</legend>
          <div className="sm:col-span-6">
            <label htmlFor="f-country" className="block text-[15px] font-medium">
              Land
            </label>
            <select
              id="f-country"
              value={customer.country}
              onChange={set("country")}
              autoComplete="country"
              className={`${inputClass} select-chevron mt-1.5`}
            >
              <option value="NL">Nederland</option>
              <option value="BE">België</option>
            </select>
          </div>
          <AddressSearch
            className="sm:col-span-6"
            value={customer.street}
            enabled={customer.country === "NL"}
            error={errors.street}
            onChange={(street) => {
              setCustomer((c) => ({ ...c, street }));
              if (errors.street) setErrors((prev) => ({ ...prev, street: undefined }));
            }}
            onPick={pickAddress}
          />
          {field("houseNumber", "Huisnummer", { autoComplete: "address-line2", className: "sm:col-span-2" })}
          {field("postalCode", "Postcode", { autoComplete: "postal-code", className: "sm:col-span-2" })}
          {field("city", "Woonplaats", { autoComplete: "address-level2", className: "sm:col-span-2" })}
        </fieldset>

        <div>
          <label htmlFor="f-discount" className="block text-[15px] font-medium">
            Kortingscode <span className="font-normal text-muted">(optioneel)</span>
          </label>
          {applied ? (
            <div className="mt-1.5 flex max-w-md flex-wrap items-center gap-3 rounded-[14px] bg-sage px-4 py-3" role="status">
              <Check className="size-5 shrink-0 text-pine" aria-hidden="true" />
              <span className="min-w-0 flex-1 text-[15px]">
                <strong className="font-semibold">{applied.code}</strong> toegepast: {applied.label} korting,{" "}
                <span className="tabular font-semibold text-pine">− {formatEuro(applied.discountCents)}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setApplied(null);
                  setDiscountCode("");
                }}
                className="inline-flex h-10 items-center gap-1 rounded-full px-3 text-sm font-medium text-ink/70 hover:bg-surface"
              >
                <X className="size-4" aria-hidden="true" /> Verwijderen
              </button>
            </div>
          ) : (
            <div className="mt-1.5 flex max-w-md gap-2">
              <input
                id="f-discount"
                value={discountCode}
                onChange={(e) => {
                  setDiscountCode(e.target.value);
                  if (discountError) setDiscountError(null);
                }}
                onKeyDown={(e) => {
                  // Enter in dit veld past de code toe in plaats van de hele bestelling te versturen.
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void applyDiscount(discountCode);
                  }
                }}
                autoComplete="off"
                autoCapitalize="characters"
                aria-invalid={discountError ? true : undefined}
                aria-describedby={discountError ? "e-discount" : undefined}
                className={`${inputClass} min-w-0 flex-1 uppercase`}
              />
              <button
                type="button"
                onClick={() => void applyDiscount(discountCode)}
                disabled={checking}
                className={buttonClass("secondary", "h-12 shrink-0 px-5")}
              >
                {checking ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
                Toepassen
              </button>
            </div>
          )}
          {discountError && (
            <p id="e-discount" role="alert" className="mt-1.5 text-sm text-co">
              {discountError}
            </p>
          )}
        </div>
      </div>

      <aside aria-label="Bestelling" className="rounded-[20px] bg-surface p-6 sm:p-7 lg:sticky lg:top-24">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-[-0.02em]">Je bestelling</h2>
          <Link href="/winkelwagen" className="text-sm font-medium text-pine underline underline-offset-4">
            Wijzigen
          </Link>
        </div>
        <ul className="mt-5 space-y-3 text-[15px]">
          {priced.map((p) => (
            <li key={p.line.key}>
              <div className="flex items-center gap-3">
                {p.line.type === "package" && <PackageImage thumb alt="" className="w-12" sizes="48px" />}
                <span className="min-w-0 flex-1 font-medium">
                  {p.title}
                  {p.recurringLabel && <span className="block text-xs font-normal text-muted">{p.recurringLabel}</span>}
                  {p.removed.length > 0 && (
                    <span className="block text-xs font-normal text-muted">Zonder: {p.removed.map((r) => r.name).join(", ")}</span>
                  )}
                </span>
                <span className="tabular shrink-0">{formatEuro(p.baseCents)}</span>
              </div>
              {p.extras.length > 0 && (
                <ul className="mt-3 space-y-2.5 text-[14px]">
                  {p.extras.map((e) => (
                    <li key={e.productId} className="flex items-center gap-3">
                      <ProductImage productId={e.productId} className="w-12 rounded-[12px]" inset="p-0.5" sizes="48px" />
                      <span className="min-w-0 flex-1">
                        <span className="tabular text-muted">{e.quantity}× </span>
                        {e.name}
                      </span>
                      <span className="tabular shrink-0">{formatEuro(e.totalCents)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-baseline justify-between text-[15px]">
          <span className="text-muted">Verzending</span>
          <span className="font-medium text-pine">Gratis</span>
        </div>
        {applied && (
          <div className="mt-3 flex items-baseline justify-between text-[15px]">
            <span className="text-muted">Korting ({applied.code})</span>
            <span className="tabular font-medium text-pine">− {formatEuro(applied.discountCents)}</span>
          </div>
        )}
        <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
          <span className="font-medium">Totaal</span>
          <span className="tabular text-[1.75rem] font-semibold tracking-[-0.03em]">
            {applied && <span className="mr-2 align-middle text-base font-normal text-muted line-through">{formatEuro(oneTimeCents)}</span>}
            {formatEuro(applied ? applied.totalCents : oneTimeCents)}
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted">Incl. btw en gratis verzending.</p>

        <UpsellCompact className="mt-5" />

        {errors.form && (
          <p role="alert" className="mt-4 flex gap-2 rounded-xl border border-co/40 bg-co-soft p-3 text-sm leading-relaxed">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-co" aria-hidden="true" />
            {errors.form}
          </p>
        )}

        <button type="submit" disabled={submitting} className={buttonClass("primary", "mt-6 h-14 w-full text-base")}>
          {submitting ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Lock className="size-4" aria-hidden="true" />
          )}
          {submitting ? "Even geduld…" : "Bestellen met betalingsverplichting"}
        </button>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          Je betaalt via een beveiligde betaalpagina (iDEAL, Bancontact en meer). Door te bestellen ga je akkoord met de{" "}
          <Link href="/voorwaarden" className="underline">
            algemene voorwaarden
          </Link>{" "}
          en lees je hoe we met je gegevens omgaan in de{" "}
          <Link href="/privacy" className="underline">
            privacyverklaring
          </Link>
          .
        </p>
      </aside>
    </form>
  );
}
