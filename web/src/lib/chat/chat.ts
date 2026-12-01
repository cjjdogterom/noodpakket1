import { createHash } from "node:crypto";

export const MAX_MESSAGE_LENGTH = 1000;
/** Maximaal aantal berichten van een bezoeker per 10 minuten. */
export const MAX_VISITOR_MESSAGES_PER_10_MIN = 15;
/** Hooguit één mail aan de eigenaar per gesprek per 10 minuten. */
export const OWNER_NOTIFY_COOLDOWN_MS = 10 * 60 * 1000;

/** De sleutel uit de browser van de bezoeker (willekeurig, 32–64 tekens). */
export function isValidVisitorKey(key: unknown): key is string {
  return typeof key === "string" && /^[A-Za-z0-9_-]{32,64}$/.test(key);
}

/** In de database staat alleen een hash van de sleutel. */
export function hashVisitorKey(key: string): string {
  return createHash("sha256").update(`chat|${key}`).digest("hex");
}

/** Tekst opschonen: spaties eraf, niet leeg, niet te lang. */
export function cleanMessage(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const text = raw.replace(/\r\n/g, "\n").trim();
  if (!text || text.length > MAX_MESSAGE_LENGTH) return null;
  return text;
}

/** Moet de eigenaar nu een mail krijgen? Eerste bericht, of het vorige seintje is lang genoeg geleden. */
export function shouldNotifyOwner(lastNotifiedAt: string | null, now: Date = new Date()): boolean {
  if (!lastNotifiedAt) return true;
  return now.getTime() - new Date(lastNotifiedAt).getTime() >= OWNER_NOTIFY_COOLDOWN_MS;
}

/** "Aan het typen" geldt zolang het laatste seintje hooguit 6 seconden oud is. */
export const TYPING_WINDOW_MS = 6000;
/** "Kijkt nu mee" zolang de bezoeker in de laatste 15 seconden berichten ophaalde. */
export const ONLINE_WINDOW_MS = 15000;

export function isTyping(at: string | null, now: Date = new Date()): boolean {
  return !!at && now.getTime() - new Date(at).getTime() < TYPING_WINDOW_MS;
}

export function isOnline(at: string | null, now: Date = new Date()): boolean {
  return !!at && now.getTime() - new Date(at).getTime() < ONLINE_WINDOW_MS;
}

export interface ChatMessageDto {
  id: number;
  sender: "visitor" | "owner";
  body: string;
  createdAt: string;
}
