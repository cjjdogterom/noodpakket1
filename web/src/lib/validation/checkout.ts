import { z } from "zod";
import { getCatalog } from "@/lib/catalog";
import { isAddableProduct, MAX_EXTRA_ITEM_LINES, MAX_EXTRA_ITEM_QUANTITY, mergeExtraItems, validateRemovedItems } from "@/lib/pricing/quote";
import type { CheckoutRequest } from "@/lib/types";

const extraItem = z.object({
  productId: z
    .string()
    .min(1)
    .max(80)
    .refine((id) => getCatalog().products.has(id), { message: "Onbekend product." })
    .refine(
      (id) => {
        const product = getCatalog().products.get(id);
        return !product || isAddableProduct(product);
      },
      { message: "Dit product kun je niet los toevoegen." },
    ),
  quantity: z.number().int().min(1).max(MAX_EXTRA_ITEM_QUANTITY),
});

/** Extra losse producten (upsells) bij het pakket. Dubbele productIds worden samengevoegd (aantallen opgeteld). */
const extraItems = z
  .array(extraItem)
  .max(MAX_EXTRA_ITEM_LINES)
  .default([])
  .superRefine((items, ctx) => {
    for (const merged of mergeExtraItems(items)) {
      if (merged.quantity > MAX_EXTRA_ITEM_QUANTITY) {
        ctx.addIssue({
          code: "custom",
          path: [items.findIndex((i) => i.productId === merged.productId), "quantity"],
          message: `Maximaal ${MAX_EXTRA_ITEM_QUANTITY} stuks per product (samen ${merged.quantity}).`,
        });
      }
    }
  })
  .transform((items) => mergeExtraItems(items));

/** Personen: geheel getal van pkg.minPersons (1) t/m pkg.maxPersons. Wordt NIET afgerond of begrensd. */
const { minPersons, maxPersons } = getCatalog().pkg;
const personsMessage = `Kies een aantal personen van ${minPersons} tot en met ${maxPersons}.`;
const persons = z
  .number({ message: personsMessage })
  .int({ message: personsMessage })
  .min(minPersons, { message: personsMessage })
  .max(maxPersons, { message: personsMessage });

/** Onderdelen die de klant weglaat ("heb ik al"). Alleen weglaatbare onderdelen; er blijft er altijd één over. */
const removedItems = z
  .array(z.string().min(1).max(80))
  .max(40)
  .default([])
  .transform((ids) => [...new Set(ids)])
  .superRefine((ids, ctx) => {
    try {
      validateRemovedItems(getCatalog().pkg, ids);
    } catch (err) {
      ctx.addIssue({ code: "custom", message: err instanceof Error ? err.message : "Ongeldig onderdeel." });
    }
  });

const packageLine = z.object({
  type: z.literal("package"),
  persons,
  extraItems,
  removedItems,
});

const subscriptionLine = z.object({
  type: z.literal("subscription"),
  plan: z.enum(["altijd-vers-maand", "altijd-vers-jaar"]),
});

/** De bestelregels (pakket, extra's, weggelaten onderdelen, abonnement). Ook gebruikt door /api/discount. */
export const checkoutLinesSchema = z.array(z.discriminatedUnion("type", [packageLine, subscriptionLine])).min(1).max(10);

const trimmed = (max: number) => z.string().trim().min(1).max(max);

export const checkoutRequestSchema = z
  .object({
    lines: checkoutLinesSchema,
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
