// Centrale toegang tot configuratie. Alles wordt LAZY gelezen, zodat `next build`
// zonder .env slaagt. Ontbreekt iets tijdens een request, dan gooien we een
// ConfigError die de route netjes als 503 teruggeeft.

export class ConfigError extends Error {
  constructor(public readonly missing: string[]) {
    super(`Configuratie ontbreekt: ${missing.join(", ")}`);
    this.name = "ConfigError";
  }
}

function read(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim() !== "" ? value.trim() : undefined;
}

function requireAll<T extends string>(names: readonly T[]): Record<T, string> {
  const missing = names.filter((n) => !read(n));
  if (missing.length) throw new ConfigError(missing);
  return Object.fromEntries(names.map((n) => [n, read(n)!])) as Record<T, string>;
}

export function supabaseConfig() {
  const v = requireAll(["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"] as const);
  return { url: v.NEXT_PUBLIC_SUPABASE_URL, serviceRoleKey: v.SUPABASE_SERVICE_ROLE_KEY };
}

export function mollieConfig() {
  const { MOLLIE_API_KEY } = requireAll(["MOLLIE_API_KEY"] as const);
  const allowLive = read("MOLLIE_ALLOW_LIVE") === "true";
  if (MOLLIE_API_KEY.startsWith("live_") && !allowLive) {
    // Veiligheidsnet: live-sleutels alleen als de eigenaar dit bewust aanzet.
    throw new ConfigError(["MOLLIE_ALLOW_LIVE=true (vereist voor een live_-sleutel)"]);
  }
  if (!MOLLIE_API_KEY.startsWith("test_") && !MOLLIE_API_KEY.startsWith("live_")) {
    throw new ConfigError(["MOLLIE_API_KEY (moet beginnen met test_ of live_)"]);
  }
  return { apiKey: MOLLIE_API_KEY, testMode: MOLLIE_API_KEY.startsWith("test_") };
}

export function isConfigured(kind: "supabase" | "mollie" | "resend" | "admin" | "cron"): boolean {
  switch (kind) {
    case "supabase":
      return !!read("NEXT_PUBLIC_SUPABASE_URL") && !!read("SUPABASE_SERVICE_ROLE_KEY");
    case "mollie":
      return !!read("MOLLIE_API_KEY");
    case "resend":
      return !!read("RESEND_API_KEY");
    case "admin":
      return !!read("ADMIN_PASSWORD");
    case "cron":
      return !!read("CRON_SECRET");
  }
}

export const env = {
  resendApiKey: () => read("RESEND_API_KEY"),
  emailFrom: () => read("EMAIL_FROM") ?? "Noodpakket <onboarding@resend.dev>",
  ownerEmail: () => read("OWNER_EMAIL"),
  /** IP-adressen (en IPv6-netwerken als "…::/64") waarvan bezoeken niet geteld worden, komma-gescheiden. */
  excludedIps: () => (read("EXCLUDED_IPS") ?? "").split(",").map((s) => s.trim()).filter(Boolean),
  /** Waar de melding "nieuwe bestelling" heen gaat; valt terug op OWNER_EMAIL. */
  orderNotifyEmail: () => read("ORDER_NOTIFY_EMAIL") ?? read("OWNER_EMAIL"),
  cronSecret: () => read("CRON_SECRET"),
  adminPassword: () => read("ADMIN_PASSWORD"),
  fulfilmentProvider: () => (read("FULFILMENT_PROVIDER") ?? "console").toLowerCase(),
  fulfilmentWebhookSecret: () => read("FULFILMENT_WEBHOOK_SECRET"),
  invoicingProvider: () => (read("INVOICING_PROVIDER") ?? "console").toLowerCase(),
  montaApiUser: () => read("MONTA_API_USER"),
  montaApiPassword: () => read("MONTA_API_PASSWORD"),
  moneybirdToken: () => read("MONEYBIRD_API_TOKEN"),
  moneybirdAdministrationId: () => read("MONEYBIRD_ADMINISTRATION_ID"),
  reviewUrl: () => read("REVIEW_URL"),
  leadHashSalt: () => read("LEAD_HASH_SALT") ?? read("CRON_SECRET") ?? "noodpakket-lead-salt",
};
