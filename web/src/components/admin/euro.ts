// Omzetten tussen centen en wat de eigenaar in een bedragveld typt.

/** "11495" → "114,95" */
export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}

/** "114,95" / "114.95" / "€ 114" → 11495; null als het geen geldig bedrag is. */
export function inputToCents(text: string): number | null {
  const clean = text.replace(/[€\s]/g, "").replace(",", ".");
  if (!/^\d+(\.\d{0,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}
