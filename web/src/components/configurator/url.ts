import type { BundleSlug, ExtraItem } from "@/lib/types";
import { encodeExtras } from "./price";

export const DEFAULT_PERSONS = 2;
export const MIN_PERSONS = 1;
export const MAX_PERSONS = 10;
/** Elk pakket is voor 2 personen; daarboven komt per persoon de add-on "Extra persoon". */
export const PERSONS_IN_BUNDLE = 2;
export const EXTRA_PERSON_ADDON_ID = "extra-persoon";

export function extraPersons(persons: number): number {
  return Math.max(0, persons - PERSONS_IN_BUNDLE);
}

export function clampPersons(n: number): number {
  if (!Number.isFinite(n)) return DEFAULT_PERSONS;
  return Math.max(MIN_PERSONS, Math.min(MAX_PERSONS, Math.round(n)));
}

/** Query-string voor een deelbare configuratie: ?pakket=&heb=&extra=&personen= */
export function configuratorQuery(config: {
  slug: BundleSlug;
  excluded?: readonly string[];
  extras?: readonly ExtraItem[];
  persons?: number;
}): string {
  const q = new URLSearchParams({ pakket: config.slug });
  if (config.excluded?.length) q.set("heb", config.excluded.join(","));
  if (config.extras?.length) q.set("extra", encodeExtras(config.extras));
  if (config.persons !== undefined && config.persons !== DEFAULT_PERSONS) q.set("personen", String(config.persons));
  // Leesbare URL: dubbele punten en komma's hoeven niet ge-escaped te worden.
  return q.toString().replace(/%3A/gi, ":").replace(/%2C/gi, ",");
}

export function configuratorHref(config: Parameters<typeof configuratorQuery>[0]): string {
  return `/samenstellen?${configuratorQuery(config)}`;
}
