"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Stuurt bij elke paginawissel een seintje naar /api/visit (zonder cookies).
 * De verwijzer (bijv. google.com) gaat alleen mee bij de eerste pagina van het bezoek.
 */
export function VisitTracker() {
  const pathname = usePathname();
  const first = useRef(true);
  const lastSent = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    // Nooit dezelfde pagina twee keer achter elkaar tellen (bijv. door een dubbele render).
    if (lastSent.current === pathname) return;
    lastSent.current = pathname;
    // Bron-label uit de link (alleen bij de eerste pagina van het bezoek): ?bron=flyer, ?ref=…, utm_source=…
    let source = "";
    if (first.current) {
      const q = new URLSearchParams(window.location.search);
      source = q.get("bron") ?? q.get("ref") ?? q.get("utm_source") ?? "";
    }
    const payload = JSON.stringify({ path: pathname, referrer: first.current ? document.referrer : "", source });
    first.current = false;
    try {
      const blob = new Blob([payload], { type: "application/json" });
      if (!navigator.sendBeacon?.("/api/visit", blob)) {
        void fetch("/api/visit", { method: "POST", body: payload, headers: { "Content-Type": "application/json" }, keepalive: true });
      }
    } catch {
      // Tellen is niet belangrijk genoeg om iets te laten mislukken.
    }
  }, [pathname]);

  return null;
}
