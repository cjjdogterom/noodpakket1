// HTTP-gedrag van POST /api/checkout bij fouten. Draait zonder Supabase/Mollie-configuratie:
// alle fouten hieronder moeten een 400 geven vóórdat de route de database of Mollie aanspreekt.
import { describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/checkout/route";
import { subscriptionPlans } from "@/data/catalog";
import { testCustomer } from "./fakes";
import { testPackage as pkg } from "./fixtures";

// Validatie en route lezen de catalogus via getCatalog(): vervang die door het vaste testpakket.
vi.mock("@/lib/catalog", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/catalog")>()),
  getCatalog: (await import("./fixtures")).getTestCatalog,
}));

async function post(body: unknown) {
  const res = await POST(
    new Request("https://shop.example.nl/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
  return { status: res.status, json: (await res.json()) as { error: string; details?: unknown } };
}

const plan = subscriptionPlans[0].id;

describe("POST /api/checkout: foutantwoorden", () => {
  it("400 bij ongeldige JSON", async () => {
    expect(await post("{niet-json")).toEqual({ status: 400, json: { error: "Ongeldige JSON." } });
  });

  it.each([0, pkg.maxPersons + 1])("400 bij %i personen (veldfout lines.0.persons)", async (persons) => {
    const { status, json } = await post({ lines: [{ type: "package", persons }], customer: testCustomer });
    expect(status).toBe(400);
    expect(json).toEqual({
      error: "Controleer je gegevens.",
      details: [{ path: "lines.0.persons", message: `Kies een aantal personen van ${pkg.minPersons} tot en met ${pkg.maxPersons}.` }],
    });
  });

  it("400 bij de opbergtas als extra (veldfout op het productId)", async () => {
    const { status, json } = await post({
      lines: [{ type: "package", persons: 2, extraItems: [{ productId: "tas-noodpakket", quantity: 1 }] }],
      customer: testCustomer,
    });
    expect(status).toBe(400);
    expect(json).toEqual({
      error: "Controleer je gegevens.",
      details: [{ path: "lines.0.extraItems.0.productId", message: "Dit product kun je niet los toevoegen." }],
    });
  });

  it("400 bij een bestelling met alleen extra's (geen pakketregel)", async () => {
    const { status, json } = await post({ lines: [{ type: "product", productId: "co-melder", quantity: 1 }], customer: testCustomer });
    expect(status).toBe(400);
    expect(json.error).toBe("Controleer je gegevens.");
    expect(json.details).toEqual([expect.objectContaining({ path: "lines.0.type" })]);
  });

  it("400 met code PACKAGE_REQUIRED bij alleen een abonnement", async () => {
    const { status, json } = await post({ lines: [{ type: "subscription", plan }], customer: testCustomer });
    expect(status).toBe(400);
    expect(json).toEqual({ error: expect.stringContaining("altijd het noodpakket"), details: { code: "PACKAGE_REQUIRED" } });
  });

  it("400 met code MULTIPLE_PACKAGES bij twee pakketregels", async () => {
    const { status, json } = await post({ lines: [{ type: "package", persons: 1 }, { type: "package", persons: 2 }], customer: testCustomer });
    expect(status).toBe(400);
    expect(json.details).toEqual({ code: "MULTIPLE_PACKAGES" });
  });

  it("400 met code MULTIPLE_SUBSCRIPTIONS bij twee abonnementen", async () => {
    const { status, json } = await post({
      lines: [{ type: "package", persons: 2 }, { type: "subscription", plan }, { type: "subscription", plan }],
      customer: testCustomer,
    });
    expect(status).toBe(400);
    expect(json.details).toEqual({ code: "MULTIPLE_SUBSCRIPTIONS" });
  });
});
