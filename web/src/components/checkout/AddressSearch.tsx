"use client";

import { useEffect, useId, useState } from "react";
import { MapPin } from "lucide-react";
import { inputClass } from "@/components/ui/styles";

/** Een gekozen adres; postcode kan ontbreken in de bron, dan blijft dat veld leeg. */
export interface PickedAddress {
  street: string;
  houseNumber: string;
  postalCode: string;
  city: string;
}

interface Suggestion extends PickedAddress {
  id: string;
  label: string;
}

/** Gratis adresdatabase van de overheid (PDOK Locatieserver, BAG). Geen sleutel nodig, CORS open. */
const PDOK_SUGGEST = "https://api.pdok.nl/bzk/locatieserver/search/v3_1/suggest";
const FIELDS = "id,weergavenaam,straatnaam,huis_nlt,postcode,woonplaatsnaam";
const MIN_CHARS = 3;
const DEBOUNCE_MS = 200;

function formatPostcode(pc: string | undefined): string {
  if (!pc) return "";
  const clean = pc.replace(/\s+/g, "").toUpperCase();
  return /^\d{4}[A-Z]{2}$/.test(clean) ? `${clean.slice(0, 4)} ${clean.slice(4)}` : clean;
}

async function fetchSuggestions(query: string, signal: AbortSignal): Promise<Suggestion[]> {
  const url = `${PDOK_SUGGEST}?q=${encodeURIComponent(query)}&fq=type:adres&rows=6&fl=${FIELDS}`;
  const res = await fetch(url, { signal });
  if (!res.ok) return [];
  const data = (await res.json()) as { response?: { docs?: Array<Record<string, unknown>> } };
  return (data.response?.docs ?? []).flatMap((d) => {
    const street = typeof d.straatnaam === "string" ? d.straatnaam : "";
    const houseNumber = typeof d.huis_nlt === "string" ? d.huis_nlt : "";
    if (!street || !houseNumber) return [];
    return [
      {
        id: String(d.id ?? `${street}-${houseNumber}`),
        label: typeof d.weergavenaam === "string" ? d.weergavenaam : `${street} ${houseNumber}`,
        street,
        houseNumber,
        postalCode: formatPostcode(typeof d.postcode === "string" ? d.postcode : undefined),
        city: typeof d.woonplaatsnaam === "string" ? d.woonplaatsnaam : "",
      },
    ];
  });
}

/**
 * Straatveld met adressuggesties. Typ straat + huisnummer (of postcode + huisnummer) en kies een adres:
 * dan worden straat, huisnummer, postcode en woonplaats ingevuld. Alle velden blijven daarna gewoon aan te passen.
 * Werkt alleen voor Nederland (`enabled`); in België is het een gewoon tekstveld.
 */
export function AddressSearch({
  value,
  onChange,
  onPick,
  enabled,
  error,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  onPick: (address: PickedAddress) => void;
  enabled: boolean;
  error?: string;
  className?: string;
}) {
  const listId = useId();
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [query, setQuery] = useState<string | null>(null); // alleen gezet als de klant zelf typt

  useEffect(() => {
    if (!enabled || query === null || query.trim().length < MIN_CHARS) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const found = await fetchSuggestions(query.trim(), controller.signal);
        setSuggestions(found);
        setActive(-1);
        setOpen(found.length > 0);
      } catch {
        // Geen suggesties (offline of dienst onbereikbaar): het veld werkt gewoon als tekstveld.
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, enabled]);

  function pick(s: Suggestion) {
    onPick({ street: s.street, houseNumber: s.houseNumber, postalCode: s.postalCode, city: s.city });
    setQuery(null);
    setSuggestions([]);
    setOpen(false);
    setActive(-1);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      pick(suggestions[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const showList = enabled && open && suggestions.length > 0;

  return (
    <div className={`relative ${className ?? ""}`}>
      <label htmlFor="f-street" className="block text-[15px] font-medium">
        Straat
      </label>
      <input
        id="f-street"
        name="street"
        type="text"
        autoComplete={enabled ? "off" : "address-line1"}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setQuery(e.target.value);
        }}
        onKeyDown={onKeyDown}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        onBlur={() => setOpen(false)}
        role={enabled ? "combobox" : undefined}
        aria-autocomplete={enabled ? "list" : undefined}
        aria-expanded={enabled ? showList : undefined}
        aria-controls={enabled ? listId : undefined}
        aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "e-street" : enabled ? "h-street" : undefined}
        required
        placeholder={enabled ? "Bijv. Kalverstraat 10 of 1012 PC 10" : undefined}
        className={`${inputClass} mt-1.5`}
      />
      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Gevonden adressen"
          className="absolute inset-x-0 z-20 mt-1.5 max-h-72 overflow-auto rounded-[14px] border border-line bg-surface p-1.5 shadow-lg"
        >
          {suggestions.map((s, i) => (
            <li
              key={s.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              // mousedown i.p.v. click: anders sluit onBlur de lijst voordat de klik aankomt.
              onMouseDown={(e) => {
                e.preventDefault();
                pick(s);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[15px] ${
                i === active ? "bg-tile" : ""
              }`}
            >
              <MapPin className="size-4 shrink-0 text-muted" aria-hidden="true" />
              <span className="min-w-0">
                <span className="font-medium">
                  {s.street} {s.houseNumber}
                </span>
                <span className="text-muted">
                  , {s.postalCode ? `${s.postalCode} ` : ""}
                  {s.city}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {error ? (
        <p id="e-street" className="mt-1 text-sm text-co">
          {error}
        </p>
      ) : (
        enabled && (
          <p id="h-street" className="mt-1 text-sm text-muted">
            Typ je straat en huisnummer en kies je adres. De rest vullen we in; je kunt alles nog aanpassen.
          </p>
        )
      )}
    </div>
  );
}
