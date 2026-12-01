"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { container } from "@/components/ui/styles";
import { Logo } from "./Logo";
import { mainNav } from "./nav";

export function SiteHeader() {
  const { count, ready } = useCart();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-md supports-[backdrop-filter]:bg-paper/75">
      <div className={clsx(container, "flex h-16 items-center justify-between gap-3 sm:gap-6")}>
        <Link href="/" className="min-w-0 rounded-md" aria-label="Naar de homepage">
          <Logo />
        </Link>

        <div className="flex shrink-0 items-center gap-2 sm:gap-6">
          <nav aria-label="Hoofdmenu" className="hidden md:block">
            <ul className="flex items-center gap-7">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={clsx(
                      "text-[15px] font-medium transition-colors",
                      isActive(item.href) ? "text-ink" : "text-ink/65 hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <Link
            href="/winkelwagen"
            className="relative inline-flex h-11 items-center gap-2 rounded-full border border-ink/12 bg-surface px-4 text-[15px] font-medium text-ink transition-colors hover:border-ink/35"
          >
            <ShoppingBag className="size-[18px] stroke-[1.75]" aria-hidden="true" />
            <span className="hidden sm:inline">Winkelwagen</span>
            <span className="sr-only sm:hidden">Winkelwagen</span>
            {ready && count > 0 && (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-pine px-1.5 py-0.5 text-xs font-medium tabular-nums text-white">
                {count}
                <span className="sr-only">&nbsp;artikelen</span>
              </span>
            )}
          </Link>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full border border-ink/12 bg-surface md:hidden"
            aria-expanded={open}
            aria-controls="mobiel-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5 stroke-[1.75]" aria-hidden="true" /> : <Menu className="size-5 stroke-[1.75]" aria-hidden="true" />}
            <span className="sr-only">{open ? "Menu sluiten" : "Menu openen"}</span>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobiel-menu" aria-label="Hoofdmenu mobiel" className="border-t border-line bg-paper md:hidden">
          <ul className={clsx(container, "flex flex-col py-2")}>
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="block border-b border-line py-4 text-lg font-medium text-ink last:border-0"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
