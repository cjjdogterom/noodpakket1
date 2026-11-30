import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { env } from "./env";
import { errorResponse } from "./http";

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/**
 * Vercel Cron stuurt `Authorization: Bearer <CRON_SECRET>` mee als CRON_SECRET is ingesteld.
 * Zonder CRON_SECRET zijn de cron-routes uitgeschakeld (503).
 */
export function authorizeCron(request: Request): NextResponse | null {
  const secret = env.cronSecret();
  if (!secret) return NextResponse.json({ error: "CRON_SECRET is niet ingesteld." }, { status: 503 });
  const header = request.headers.get("authorization") ?? "";
  if (!safeEqual(header, `Bearer ${secret}`)) return NextResponse.json({ error: "Niet geautoriseerd." }, { status: 401 });
  return null;
}

/** Standaard-wrapper voor cron-routes: autorisatie, uitvoeren, resultaat als JSON. */
export async function runCron(request: Request, name: string, job: () => Promise<unknown>) {
  const denied = authorizeCron(request);
  if (denied) return denied;
  const started = Date.now();
  try {
    const result = await job();
    console.info(`[cron:${name}] klaar in ${Date.now() - started} ms`, result);
    return NextResponse.json({ ok: true, job: name, result });
  } catch (err) {
    return errorResponse(err, `cron:${name}`);
  }
}
