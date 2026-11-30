import { NextResponse } from "next/server";
import { ConfigError } from "./env";

export function jsonError(status: number, error: string, details?: unknown) {
  return NextResponse.json(details === undefined ? { error } : { error, details }, { status });
}

/** Vertaalt bekende fouten naar nette HTTP-antwoorden; onbekende fouten worden 500. */
export function errorResponse(err: unknown, context: string) {
  if (err instanceof ConfigError) {
    console.error(`[${context}] ${err.message}`);
    return jsonError(503, "Deze functie is nog niet geconfigureerd. Probeer het later opnieuw.");
  }
  console.error(`[${context}]`, err);
  return jsonError(500, "Er ging iets mis. Probeer het later opnieuw.");
}
