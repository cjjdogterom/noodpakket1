import { site } from "@/config/site";

/** Woordmerk: neutraal symbool (pakbon met vinkje) + merknaam uit de config. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ""}`}>
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
        <rect x="3" y="2" width="26" height="28" rx="5" fill="#234A3F" />
        <path d="M9 10h14M9 16h8" stroke="#E1E9E2" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M17.5 22.5l2.8 2.8 5.2-6" stroke="#E9A23B" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="font-display text-[19px] font-extrabold leading-none tracking-tight text-ink">{site.name}</span>
    </span>
  );
}
