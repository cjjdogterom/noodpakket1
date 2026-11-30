/** Telt een Mollie-interval ("1 month", "12 months", "14 days", "2 weeks") op bij een datum (UTC). */
export function addInterval(date: Date, interval: string): Date {
  const match = /^(\d+)\s+(day|days|week|weeks|month|months)$/.exec(interval.trim());
  if (!match) throw new Error(`Onbekend interval: ${interval}`);
  const n = Number(match[1]);
  const d = new Date(date.getTime());
  if (match[2].startsWith("day")) d.setUTCDate(d.getUTCDate() + n);
  else if (match[2].startsWith("week")) d.setUTCDate(d.getUTCDate() + 7 * n);
  else addMonths(d, n);
  return d;
}

/** Maanden optellen zonder over het einde van de maand heen te schieten (31 jan + 1 = 28/29 feb). */
export function addMonths(d: Date, months: number): Date {
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, lastDay));
  return d;
}

export function toIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}
