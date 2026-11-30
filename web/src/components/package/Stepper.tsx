"use client";

import clsx from "clsx";
import { Minus, Plus } from "lucide-react";

/**
 * Plus/min-knoppen met het aantal ertussen. Gebruikt voor het aantal personen en het
 * aantal van een extra. `min` mag 0 zijn: dan haalt de minknop het item weg.
 */
export function Stepper({
  value,
  min,
  max,
  onChange,
  label,
  unit,
  size = "md",
  decreaseLabel = "Eén minder",
  increaseLabel = "Eén meer",
  className,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
  /** Toegankelijke naam van de groep, bijv. "Aantal personen". */
  label: string;
  /** Eenheid achter het getal, bijv. "personen". */
  unit?: (n: number) => string;
  size?: "sm" | "md" | "lg";
  decreaseLabel?: string;
  increaseLabel?: string;
  className?: string;
}) {
  const btn = clsx(
    "inline-flex shrink-0 items-center justify-center rounded-full border-2 border-line bg-surface text-ink transition-colors hover:border-pine hover:text-pine disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink",
    size === "lg" ? "size-12" : size === "md" ? "size-11" : "size-10",
  );
  const icon = size === "lg" ? "size-5" : "size-4";

  return (
    <div role="group" aria-label={label} className={clsx("inline-flex items-center gap-2", className)}>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={decreaseLabel}
      >
        <Minus className={icon} aria-hidden="true" />
      </button>
      <output
        aria-live="polite"
        className={clsx(
          "text-center font-mono tabular-nums",
          size === "lg" ? "min-w-[7.5rem] text-lg" : size === "md" ? "min-w-[6.5rem] text-base" : "min-w-9 text-[15px]",
        )}
      >
        <span className={clsx(size === "lg" && "font-display text-3xl font-extrabold not-italic")}>{value}</span>
        {unit && <span className="ml-1.5 text-muted"> {unit(value)}</span>}
      </output>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={increaseLabel}
      >
        <Plus className={icon} aria-hidden="true" />
      </button>
    </div>
  );
}
