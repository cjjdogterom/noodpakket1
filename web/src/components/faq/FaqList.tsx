import { Plus } from "lucide-react";
import type { FaqItem } from "./faq-data";

/** Uitklapbare vragen met native <details>: toegankelijk en zonder JavaScript. */
export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium leading-snug transition-colors hover:text-pine marker:hidden [&::-webkit-details-marker]:hidden">
            {item.q}
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-ink/12 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-open:rotate-45">
              <Plus className="size-4" aria-hidden="true" />
            </span>
          </summary>
          <p className="max-w-2xl pb-6 text-base leading-relaxed text-ink/75">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
