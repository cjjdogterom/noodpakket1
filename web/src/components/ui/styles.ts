import clsx from "clsx";

type Variant = "primary" | "secondary" | "ghost" | "lamp";

export function buttonClass(variant: Variant = "primary", extra?: string) {
  return clsx(
    "inline-flex items-center justify-center gap-2 rounded-full py-3 text-[15px] font-bold leading-none transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60",
    variant !== "ghost" && "px-5",
    variant === "primary" && "bg-pine text-white hover:bg-pine-deep",
    variant === "secondary" && "border-2 border-pine text-pine hover:bg-sage",
    variant === "ghost" && "text-pine underline-offset-4 hover:underline",
    variant === "lamp" && "bg-lamp text-ink hover:bg-[#d9922a]",
    extra,
  );
}

export const container = "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8";

export const eyebrow = "font-mono text-xs font-medium uppercase tracking-[0.14em] text-muted";

export const inputClass =
  "w-full rounded-lg border-2 border-line bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-muted/70 focus:border-pine focus:outline-none aria-[invalid=true]:border-co";
