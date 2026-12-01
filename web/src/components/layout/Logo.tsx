import { site } from "@/config/site";

/** Woordmerk: neutraal symbool (pakbon met vinkje) + merknaam uit de config. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex min-w-0 items-center gap-2.5 ${className ?? ""}`}>
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
        <rect x="3" y="2" width="26" height="28" rx="8" fill="#1F5041" />
        <path d="M10 11h12M10 16.5h7" stroke="#E3EAE5" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M17.8 22.4l2.6 2.6 4.8-5.6" stroke="#F0A236" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="truncate text-[16px] font-semibold leading-none tracking-[-0.02em] text-ink sm:text-[18px]">{site.name}</span>
    </span>
  );
}
