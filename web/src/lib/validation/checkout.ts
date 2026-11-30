import { z } from "zod";
import type { CheckoutRequest } from "@/lib/types";

const quantity = z.number().int().min(1).max(25);

const bundleLine = z.object({
  type: z.literal("bundle"),
  slug: z.enum(["basis-72", "gezin-72", "zonder-stroom-gas", "thuisblijf-7-dagen"]),
  quantity,
  excludeProductIds: z.array(z.string().max(80)).max(50).default([]),
});

const addonLine = z.object({
  type: z.literal("addon"),
  id: z.string().min(1).max(80),
  quantity,
});

const subscriptionLine = z.object({
  type: z.literal("subscription"),
  plan: z.enum(["altijd-vers-maand", "altijd-vers-jaar"]),
});

const trimmed = (max: number) => z.string().trim().min(1).max(max);

export const checkoutRequestSchema = z
  .object({
    lines: z.array(z.discriminatedUnion("type", [bundleLine, addonLine, subscriptionLine])).min(1).max(30),
    customer: z.object({
      email: z.string().trim().toLowerCase().pipe(z.email()),
      firstName: trimmed(80),
      lastName: trimmed(80),
      phone: z.string().trim().max(30).optional().transform((v) => (v ? v : undefined)),
      street: trimmed(120),
      houseNumber: trimmed(20),
      postalCode: trimmed(12),
      city: trimmed(80),
      country: z.enum(["NL", "BE"]),
    }),
    discountCode: z.string().trim().max(40).optional().transform((v) => (v ? v.toUpperCase() : undefined)),
  })
  .superRefine((value, ctx) => {
    const pc = value.customer.postalCode.replace(/\s+/g, "").toUpperCase();
    const ok = value.customer.country === "NL" ? /^[1-9][0-9]{3}[A-Z]{2}$/.test(pc) : /^[1-9][0-9]{3}$/.test(pc);
    if (!ok) {
      ctx.addIssue({ code: "custom", path: ["customer", "postalCode"], message: "Ongeldige postcode." });
    }
  });

export function parseCheckoutRequest(input: unknown):
  | { success: true; data: CheckoutRequest }
  | { success: false; issues: Array<{ path: string; message: string }> } {
  const result = checkoutRequestSchema.safeParse(input);
  if (!result.success) {
    return {
      success: false,
      issues: result.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    };
  }
  const data = result.data;
  const pc = data.customer.postalCode.replace(/\s+/g, "").toUpperCase();
  data.customer.postalCode = data.customer.country === "NL" ? `${pc.slice(0, 4)} ${pc.slice(4)}` : pc;
  return { success: true, data: data as CheckoutRequest };
}

export const b2bLeadSchema = z.object({
  company: trimmed(120),
  name: trimmed(120),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  phone: z.string().trim().max(30).optional().transform((v) => (v ? v : undefined)),
  employees: z.union([z.string().trim().min(1).max(40), z.number().int().min(1).max(1_000_000).transform(String)]),
  message: z.string().trim().min(1).max(5000),
  /** Honeypot: onzichtbaar veld, mensen laten het leeg. */
  website: z.string().max(500).optional(),
});
export type B2BLeadInput = z.infer<typeof b2bLeadSchema>;
