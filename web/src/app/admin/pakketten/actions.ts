"use server";

import fs from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { products } from "@/data/catalog";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/admin-auth";

export interface SaveBundlesState {
  ok: boolean;
  message: string;
}

const SLUGS = ["basis", "lite", "pro", "max"] as const;
const productIds = new Set(products.map((p) => p.id));

const bundleSchema = z.object({
  slug: z.enum(SLUGS),
  name: z.string().trim().min(1).max(40),
  subtitle: z.string().trim().min(1).max(240),
  persons: z.string().trim().min(1).max(40),
  priceCents: z.number().int().min(100).max(1_000_000),
  highlight: z.boolean(),
  items: z
    .array(
      z.object({
        productId: z.string().refine((id) => productIds.has(id), "Onbekend product"),
        quantity: z.number().int().min(1).max(100),
      }),
    )
    .min(1)
    .max(60),
});

const payloadSchema = z
  .array(bundleSchema)
  .length(4)
  .refine((list) => SLUGS.every((s) => list.filter((b) => b.slug === s).length === 1), "Elk niveau precies één keer")
  .refine((list) => list.every((b) => new Set(b.items.map((i) => i.productId)).size === b.items.length), "Dubbel product in een pakket")
  .refine((list) => list.filter((b) => b.highlight).length <= 1, "Maximaal één uitgelicht pakket");

async function assertAdmin() {
  const jar = await cookies();
  if (!(await isValidAdminSession(jar.get(ADMIN_COOKIE)?.value))) throw new Error("Niet geautoriseerd");
}

/** Schrijft bundles.json via de GitHub-API; Vercel bouwt daarna automatisch een nieuwe versie. */
async function commitToGitHub(content: string): Promise<string> {
  const token = process.env.GITHUB_TOKEN!;
  const repo = process.env.GITHUB_REPO || "cjjdogterom/noodpakket1";
  const branch = process.env.GITHUB_BRANCH || "main";
  const filePath = process.env.BUNDLES_PATH || "web/src/data/bundles.json";
  const url = `https://api.github.com/repos/${repo}/contents/${filePath}`;
  const headers = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };

  const current = await fetch(`${url}?ref=${encodeURIComponent(branch)}`, { headers, cache: "no-store" });
  if (!current.ok) {
    console.error("[pakketten] GitHub GET mislukt", current.status, repo, filePath, branch, (await current.text()).slice(0, 300));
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
    body: JSON.stringify({
      message: "Pakketten aangepast via admin",
      content: Buffer.from(content, "utf8").toString("base64"),
      sha,
      branch,
    }),
  });
  if (!res.ok) {
    console.error("[pakketten] GitHub PUT mislukt", res.status, (await res.text()).slice(0, 300));
    throw new Error(`GitHub weigerde het opslaan (${res.status}). Heeft de token schrijfrechten (Contents: Read and write) op ${repo}?`);
  }
  console.info("[pakketten] opgeslagen via GitHub", repo, branch);
  return "Opgeslagen in GitHub. Vercel zet de nieuwe pakketten binnen 1 à 2 minuten online.";
}

export async function saveBundles(_prev: SaveBundlesState, formData: FormData): Promise<SaveBundlesState> {
  try {
    await assertAdmin();
    const parsed = payloadSchema.safeParse(JSON.parse(String(formData.get("bundles") ?? "[]")));
    if (!parsed.success) {
      return { ok: false, message: `Niet opgeslagen: ${parsed.error.issues.map((i) => i.message).join("; ")}` };
    }
    const ordered = SLUGS.map((s) => parsed.data.find((b) => b.slug === s)!);
    const content = JSON.stringify({ updatedAt: new Date().toISOString(), updatedBy: "admin", bundles: ordered }, null, 2) + "\n";

    if (process.env.GITHUB_TOKEN) {
      return { ok: true, message: await commitToGitHub(content) };
    }
    if (process.env.NODE_ENV !== "production") {
      await fs.writeFile(path.join(process.cwd(), "src", "data", "bundles.json"), content, "utf8");
      revalidatePath("/", "layout");
      return { ok: true, message: "Lokaal opgeslagen in src/data/bundles.json. Herlaad de site om het te zien; commit en push om het live te zetten." };
    }
    console.warn("[pakketten] geen GITHUB_TOKEN in deze omgeving");
    return {
      ok: false,
      message:
        "Opslaan op de live site kan pas als GITHUB_TOKEN is ingesteld in Vercel (zie Documenten → Setup, stap 7b). Er is niets gewijzigd.",
    };
  } catch (err) {
    console.error("[pakketten] opslaan mislukt", err);
    return { ok: false, message: err instanceof Error ? err.message : "Opslaan mislukt." };
  }
}
