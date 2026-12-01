"use client";

import { useEffect, useState } from "react";
import { centsToInput, inputToCents } from "./euro";

/**
 * Bedragveld in euro's dat je gewoon kunt typen (met komma of punt).
 * Tijdens het typen wordt de tekst niet opgemaakt; pas bij het verlaten van het veld.
 * Verandert de waarde van buitenaf (bijvoorbeeld de knop "Zet op ±30% marge"), dan volgt het veld.
 */
export function EuroInput({
  cents,
  onChange,
  className,
  "aria-label": ariaLabel,
}: {
  cents: number;
  onChange: (cents: number) => void;
  className?: string;
  "aria-label"?: string;
}) {
  const [text, setText] = useState(() => centsToInput(cents));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setText(centsToInput(cents));
  }, [cents, focused]);

  const invalid = inputToCents(text) === null;

  return (
    <input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      aria-label={ariaLabel}
      aria-invalid={invalid || undefined}
      value={text}
      onFocus={(e) => {
        setFocused(true);
        e.target.select();
      }}
      onChange={(e) => {
        setText(e.target.value);
        const next = inputToCents(e.target.value);
        if (next !== null) onChange(next);
      }}
      onBlur={() => {
        setFocused(false);
        setText(centsToInput(cents));
      }}
      className={`${className ?? ""} ${invalid ? "border-co" : ""}`}
    />
  );
}
