"use client";

/**
 * Een stap in de verkooptrechter tellen, zoals een klik op "In winkelwagen".
 * Wordt opgeslagen als paginaweergave met pad "/_stap/<naam>" (zelfde anonieme telling, geen cookies).
 */
export function trackStep(step: "in-winkelwagen" | "betaalknop") {
  try {
    const payload = JSON.stringify({ path: `/_stap/${step}`, referrer: "", source: "" });
    const blob = new Blob([payload], { type: "application/json" });
    if (!navigator.sendBeacon?.("/api/visit", blob)) {
      void fetch("/api/visit", { method: "POST", body: payload, headers: { "Content-Type": "application/json" }, keepalive: true });
    }
  } catch {
    // tellen mag nooit iets laten mislukken
  }
}
