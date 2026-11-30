import type { Cents, VatRate } from "./types";

/** Btw-bedrag dat in een bruto bedrag (incl. btw) zit, afgerond op hele centen. */
export function vatFromGross(grossCents: Cents, rate: VatRate): Cents {
  return Math.round((grossCents * rate) / (100 + rate));
}

/** Mollie wil bedragen als string met 2 decimalen ("12.34"). */
export function centsToMollieValue(cents: Cents): string {
  if (!Number.isInteger(cents) || cents < 0) throw new Error(`Ongeldig bedrag in centen: ${cents}`);
  return (cents / 100).toFixed(2);
}

export function mollieValueToCents(value: string): Cents {
  const [whole, frac = ""] = value.split(".");
  return Number(whole) * 100 + Number((frac + "00").slice(0, 2));
}

export function formatEuro(cents: Cents): string {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(cents / 100);
}

/**
 * Verdeelt `total` over sleutels naar rato van `weights`, zonder afrondingsverlies
 * (grootste-rest-methode). Som van het resultaat is altijd exact `total`.
 */
export function allocate<K extends string>(total: number, weights: Record<K, number>): Record<K, number> {
  const keys = Object.keys(weights) as K[];
  const sum = keys.reduce((s, k) => s + weights[k], 0);
  const result = {} as Record<K, number>;
  if (sum <= 0) {
    keys.forEach((k, i) => (result[k] = i === 0 ? total : 0));
    return result;
  }
  let assigned = 0;
  const rests: Array<{ k: K; rest: number }> = [];
  for (const k of keys) {
    const exact = (total * weights[k]) / sum;
    const floor = Math.floor(exact);
    result[k] = floor;
    assigned += floor;
    rests.push({ k, rest: exact - floor });
  }
  rests.sort((a, b) => b.rest - a.rest);
  for (let i = 0; i < total - assigned; i++) result[rests[i % rests.length].k] += 1;
  return result;
}
