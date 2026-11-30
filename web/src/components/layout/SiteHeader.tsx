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
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/80">
      <div className={clsx(container, "flex h-16 items-center justify-between gap-4")}>
        <Link href="/" className="rounded-md" aria-label="Naar de homepage">
          <Logo />
        </Link>

        <nav aria-label="Hoofdmenu" className="hidden lg:block">
          <ul className="flex items-center gap-0.5 xl:gap-1">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={clsx(
                    "whitespace-nowrap rounded-full px-2.5 py-2 text-[15px] font-bold transition-colors xl:px-3.5",
                    isActive(item.href) ? "bg-sage text-pine" : "text-ink/80 hover:text-pine",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/winkelwagen"
            className="relative inline-flex h-11 items-center gap-2 rounded-full border-2 border-line bg-surface px-4 text-[15px] font-bold text-ink hover:border-pine"
          >
            <ShoppingBag className="size-[18px]" aria-hidden="true" />
            <span className="hidden sm:inline">Winkelwagen</span>
            <span className="sr-only sm:hidden">Winkelwagen</span>
            {ready && count > 0 && (
              <span className="ml-0.5 inline-flex min-w-6 items-center justify-center rounded-full bg-lamp px-1.5 font-mono text-xs font-medium text-ink">
                {count}
                <span className="sr-only">&nbsp;artikelen</span>
              </span>
            )}
          </Link>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full border-2 border-line bg-surface lg:hidden"
            aria-expanded={open}
            aria-controls="mobiel-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            <span className="sr-only">{open ? "Menu sluiten" : "Menu openen"}</span>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobiel-menu" aria-label="Hoofdmenu mobiel" className="border-t border-line bg-paper lg:hidden">
          <ul className={clsx(container, "flex flex-col py-3")}>
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="block rounded-lg px-2 py-3 text-lg font-bold text-ink hover:bg-sage"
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
