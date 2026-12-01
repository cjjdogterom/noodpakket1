"use server";

import fs from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { products } from "@/data/catalog";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/admin-auth";

export interface SavePackageState {
  ok: boolean;
  message: string;
}

const productIds = new Set(products.map((p) => p.id));
const productId = z.string().refine((id) => productIds.has(id), "Onbekend product");

const packageSchema = z
  .object({
    name: z.string().trim().min(1).max(60),
    subtitle: z.string().trim().min(1).max(300),
    minPersons: z.literal(1),
    maxPersons: z.number().int().min(1).max(20),
    defaultPersons: z.number().int().min(1).max(20),
    basePriceCents: z.number().int().min(100).max(1_000_000),
    perPersonPriceCents: z.number().int().min(0).max(1_000_000),
    items: z
      .array(
        z.object({
          productId,
          perPerson: z.number().int().min(0).max(100),
          perHousehold: z.number().int().min(0).max(100),
          removeCreditCents: z.number().int().min(0).max(100_000).optional(),
        }),
      )
      .min(1)
      .max(60),
    upsells: z.array(z.object({ productId, pitch: z.string().trim().min(1).max(140) })).max(20),
  })
  .refine((p) => p.defaultPersons <= p.maxPersons, "Standaard aantal personen is hoger dan het maximum")
  .refine((p) => new Set(p.items.map((i) => i.productId)).size === p.items.length, "Dubbel product in het pakket")
  .refine((p) => p.items.every((i) => i.perPerson + i.perHousehold > 0), "Een product in het pakket heeft aantal 0")
  .refine((p) => new Set(p.upsells.map((u) => u.productId)).size === p.upsells.length, "Dubbel product bij de extra's")
  .refine((p) => p.upsells.every((u) => u.productId !== "tas-noodpakket"), "De tas kan geen extra zijn")
  .refine(
    (p) => p.items.reduce((s, i) => s + (i.removeCreditCents ?? 0), 0) < p.basePriceCents,
    "De kortingen bij weglaten zijn samen hoger dan de pakketprijs",
  );

async function assertAdmin() {
  const jar = await cookies();
  if (!(await isValidAdminSession(jar.get(ADMIN_COOKIE)?.value))) throw new Error("Niet geautoriseerd");
}

/** Schrijft package.json via de GitHub-API; Vercel bouwt daarna automatisch een nieuwe versie. */
async function commitToGitHub(content: string): Promise<string> {
  const token = process.env.GITHUB_TOKEN!;
  const repo = process.env.GITHUB_REPO || "cjjdogterom/noodpakket1";
  const branch = process.env.GITHUB_BRANCH || "main";
  const filePath = process.env.PACKAGE_PATH || "web/src/data/package.json";
  const url = `https://api.github.com/repos/${repo}/contents/${filePath}`;
  const headers = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };

  const current = await fetch(`${url}?ref=${encodeURIComponent(branch)}`, { headers, cache: "no-store" });
  if (!current.ok) {
    console.error("[pakket] GitHub GET mislukt", current.status, repo, filePath, branch, (await current.text()).slice(0, 300));
    throw new Error(
      current.status === 401
        ? "GitHub weigert de token (401): verlopen of verkeerd gekopieerd."
        : `GitHub kan het bestand niet lezen (${current.status}). Heeft de token toegang tot ${repo}?`,
    );
  }
  const { sha } = (await current.json()) as { sha: string };

  const res = await fetch(url, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ message: "Pakket aangepast via admin", content: Buffer.from(content, "utf8").toString("base64"), sha, branch }),
  });
  if (!res.ok) {
    console.error("[pakket] GitHub PUT mislukt", res.status, (await res.text()).slice(0, 300));
    throw new Error(`GitHub weigerde het opslaan (${res.status}). Heeft de token schrijfrechten (Contents: Read and write) op ${repo}?`);
  }
  console.info("[pakket] opgeslagen via GitHub", repo, branch);
  return "Opgeslagen. Vercel zet het pakket binnen 1 à 2 minuten online (herlaad de site daarna).";
}

export async function savePackage(_prev: SavePackageState, formData: FormData): Promise<SavePackageState> {
  try {
    await assertAdmin();
    const parsed = packageSchema.safeParse(JSON.parse(String(formData.get("package") ?? "{}")));
    if (!parsed.success) {
      return { ok: false, message: `Niet opgeslagen: ${parsed.error.issues.map((i) => i.message).join("; ")}` };
    }
    const content = JSON.stringify({ updatedAt: new Date().toISOString(), updatedBy: "admin", package: parsed.data }, null, 2) + "\n";

    if (process.env.GITHUB_TOKEN) return { ok: true, message: await commitToGitHub(content) };
    if (process.env.NODE_ENV !== "production") {
      await fs.writeFile(path.join(process.cwd(), "src", "data", "package.json"), content, "utf8");
      revalidatePath("/", "layout");
      return { ok: true, message: "Lokaal opgeslagen in src/data/package.json. Commit en push om het live te zetten." };
    }
    console.warn("[pakket] geen GITHUB_TOKEN in deze omgeving");
    return { ok: false, message: "Opslaan op de live site kan pas als GITHUB_TOKEN is ingesteld in Vercel (zie Documenten → Setup, stap 7b)." };
  } catch (err) {
    console.error("[pakket] opslaan mislukt", err);
    return { ok: false, message: err instanceof Error ? err.message : "Opslaan mislukt." };
  }
}
