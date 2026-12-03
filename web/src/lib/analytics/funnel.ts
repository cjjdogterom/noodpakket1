/** De stappen van de verkooptrechter, met de paden die bij elke stap horen. */
export const FUNNEL_STEPS = [
  { key: "pakket", label: "Pakket bekeken", hint: "pakketpagina geopend", paths: ["/pakket"] },
  { key: "in-winkelwagen", label: "In winkelwagen gedaan", hint: "op de knop geklikt", paths: ["/_stap/in-winkelwagen"] },
  { key: "winkelwagen", label: "Winkelwagen bekeken", hint: "/winkelwagen geopend", paths: ["/winkelwagen"] },
  { key: "afrekenen", label: "Afrekenen geopend", hint: "formulier gezien", paths: ["/afrekenen"] },
  { key: "betaalknop", label: "Op de betaalknop gedrukt", hint: "order aangemaakt, naar Mollie", paths: ["/_stap/betaalknop"] },
] as const;

export const FUNNEL_PATHS: string[] = FUNNEL_STEPS.flatMap((s) => [...s.paths]);

export interface FunnelRow {
  day: string;
  visitor_hash: string;
  path: string;
}

export interface FunnelStep {
  key: string;
  label: string;
  hint: string;
  visitors: number;
}

/**
 * Unieke bezoekers per stap (een bezoeker = dezelfde anonieme code op dezelfde dag).
 * De eerste stap ("Bezoekers") en de laatste ("Betaald", uit de orders) komen van buiten.
 */
export function computeFunnel(totalVisitors: number, rows: FunnelRow[], paidOrders: number): FunnelStep[] {
  const per = new Map<string, Set<string>>();
  for (const r of rows) {
    const step = FUNNEL_STEPS.find((s) => (s.paths as readonly string[]).includes(r.path));
    if (!step) continue;
    if (!per.has(step.key)) per.set(step.key, new Set());
    per.get(step.key)!.add(`${r.day}|${r.visitor_hash}`);
  }
  return [
    { key: "bezoekers", label: "Bezoekers", hint: "unieke bezoekers per dag", visitors: totalVisitors },
    ...FUNNEL_STEPS.map((s) => ({ key: s.key, label: s.label, hint: s.hint, visitors: per.get(s.key)?.size ?? 0 })),
    { key: "betaald", label: "Betaald", hint: "betaalde bestellingen", visitors: paidOrders },
  ];
}

/** Deel van de vorige stap dat doorging, als percentage (null als de vorige stap 0 is). */
export function stepConversion(steps: FunnelStep[], index: number): number | null {
  if (index === 0) return null;
  const prev = steps[index - 1].visitors;
  return prev > 0 ? Math.round((steps[index].visitors / prev) * 100) : null;
}
