"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/admin-auth";
import { check, getServiceSupabase } from "@/lib/supabase/server";
import type { ActionState } from "../actions";

async function guarded(fn: () => Promise<string>): Promise<ActionState> {
  try {
    const jar = await cookies();
    if (!(await isValidAdminSession(jar.get(ADMIN_COOKIE)?.value))) throw new Error("Niet geautoriseerd");
    return { ok: true, message: await fn() };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : String(err) };
  }
}

const createSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{3,30}$/, "Gebruik 3 tot 30 letters, cijfers, - of _ (geen spaties)."),
    kind: z.enum(["percent", "amount"]),
    value: z
      .string()
      .trim()
      .transform((v) => Number(v.replace(",", ".")))
      .pipe(z.number().positive("Vul een bedrag of percentage groter dan 0 in.")),
    validUntil: z.string().trim().optional(),
    maxRedemptions: z.string().trim().optional(),
  })
  .refine((v) => v.kind !== "percent" || v.value <= 100, { message: "Een percentage kan niet hoger dan 100 zijn.", path: ["value"] });

/** Nieuwe kortingscode. Percentage óf vast bedrag (incl. btw), optioneel einddatum en maximaal aantal keer. */
export async function createDiscountCode(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded(async () => {
    const parsed = createSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Controleer de invoer.");
    const v = parsed.data;
    const max = v.maxRedemptions ? Number(v.maxRedemptions) : null;
    if (max !== null && (!Number.isInteger(max) || max < 1)) throw new Error("Maximaal aantal keer moet een heel getal van 1 of meer zijn.");
    // Einddatum: tot en met die dag (Nederlandse tijd, 23:59).
    const validUntil = v.validUntil ? new Date(`${v.validUntil}T23:59:59+01:00`).toISOString() : null;

    const db = getServiceSupabase();
    const { error } = await db.from("discount_codes").insert({
      code: v.code,
      percent_off: v.kind === "percent" ? Math.round(v.value * 100) / 100 : null,
      amount_off_cents: v.kind === "amount" ? Math.round(v.value * 100) : null,
      active: true,
      valid_until: validUntil,
      max_redemptions: max,
    });
    if (error) {
      if (error.code === "23505") throw new Error(`De code ${v.code} bestaat al.`);
      throw new Error(error.message);
    }
    revalidatePath("/admin/kortingscodes");
    return `Kortingscode ${v.code} aangemaakt.`;
  });
}

/** Code aan- of uitzetten. Uitgezette codes worden bij het afrekenen geweigerd. */
export async function toggleDiscountCode(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded(async () => {
    const code = String(formData.get("code") ?? "");
    const active = formData.get("active") === "true";
    check(await getServiceSupabase().from("discount_codes").update({ active }).eq("code", code), "code bijwerken");
    revalidatePath("/admin/kortingscodes");
    return active ? `${code} staat weer aan.` : `${code} staat uit.`;
  });
}

/** Verwijderen kan alleen als de code nog nooit in een bestelling is gebruikt; anders uitzetten. */
export async function deleteDiscountCode(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded(async () => {
    const code = String(formData.get("code") ?? "");
    const db = getServiceSupabase();
    const { count, error } = await db.from("orders").select("id", { count: "exact", head: true }).eq("discount_code", code);
    if (error) throw new Error(`Supabase (gebruik controleren): ${error.message}`);
    if ((count ?? 0) > 0) throw new Error(`${code} is al in ${count} bestelling(en) gebruikt. Zet hem uit in plaats van verwijderen.`);
    check(await db.from("discount_codes").delete().eq("code", code), "code verwijderen");
    revalidatePath("/admin/kortingscodes");
    return `${code} verwijderd.`;
  });
}
