import { createBrowserClient } from "@supabase/ssr";

import { publicSupabaseEnv } from "./env";
import type { Database } from "./types";

/** Supabase client for Client Components (browser). */
export function createClient() {
  const { url, anonKey } = publicSupabaseEnv();
  return createBrowserClient<Database>(url, anonKey);
}
