import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseConfig } from "@/lib/env";

let client: SupabaseClient | null = null;

/**
 * Supabase-client met de service-role-sleutel (omzeilt RLS). ALLEEN server-side gebruiken.
 * Lazy: gooit ConfigError als de env-variabelen ontbreken.
 */
export function getServiceSupabase(): SupabaseClient {
  if (client) return client;
  const { url, serviceRoleKey } = supabaseConfig();
  client = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { "x-application-name": "noodpakket-web" } },
  });
  return client;
}

/** Gooit een leesbare fout als een Supabase-call mislukt. */
export function check<T>(result: { data: T; error: { message: string } | null }, what: string): T {
  if (result.error) throw new Error(`Supabase (${what}): ${result.error.message}`);
  return result.data;
}

/** Zoals check(), maar voor .single(): gooit ook als er geen rij terugkomt. */
export function checkRow<T>(result: { data: T | null; error: { message: string } | null }, what: string): T {
  if (result.error) throw new Error(`Supabase (${what}): ${result.error.message}`);
  if (result.data === null) throw new Error(`Supabase (${what}): geen rij teruggekregen`);
  return result.data;
}
