import { ChevronDown } from "lucide-react";
import type { FaqItem } from "./faq-data";

/** Uitklapbare vragen met native <details>: toegankelijk en zonder JavaScript. */
export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y-2 divide-line border-y-2 border-line">
      {items.map((item) => (
        <details key={item.q} className="group py-1">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-bold leading-snug marker:hidden [&::-webkit-details-marker]:hidden">
            {item.q}
            <ChevronDown
              className="size-5 shrink-0 text-pine transition-transform duration-200 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <p className="max-w-3xl pb-5 text-[16px] leading-relaxed text-ink/85">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
