import clsx from "clsx";

type Variant = "primary" | "secondary" | "ghost" | "lamp";

/**
 * Knoppen zijn altijd pillen. "lamp" blijft bestaan voor bestaande aanroepen,
 * maar ziet er hetzelfde uit als primary: er is één actiekleur.
 */
export function buttonClass(variant: Variant = "primary", extra?: string) {
  return clsx(
    "inline-flex items-center justify-center gap-2 rounded-full text-[15px] font-medium leading-none whitespace-nowrap",
    "transition-[background-color,border-color,color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98]",
    "disabled:cursor-not-allowed disabled:opacity-60",
    variant !== "ghost" && "h-12 px-6",
    (variant === "primary" || variant === "lamp") && "bg-pine text-white hover:bg-pine-deep",
    variant === "secondary" && "border border-ink/15 bg-surface text-ink hover:border-ink/40",
    variant === "ghost" && "text-pine underline-offset-4 hover:underline",
    extra,
  );
}

export const container = "mx-auto w-full max-w-[1240px] px-5 sm:px-8";

/** Klein label boven een kop. Spaarzaam gebruiken: hooguit één per drie secties. */
export const eyebrow = "text-[13px] font-medium tracking-[0.01em] text-muted";

export const inputClass =
  "w-full rounded-xl border border-ink/15 bg-surface px-4 py-3 text-base text-ink placeholder:text-muted transition-colors focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/20 aria-[invalid=true]:border-co";

/** De tegel waarop productbeelden staan. */
export const tileClass = "rounded-[20px] bg-tile";
