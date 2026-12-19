import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import { publicSupabaseEnv, serviceRoleKey } from "./env";
import type { Database } from "./types";

/**
 * Service-role client: bypasses RLS. Server-only (enforced by the `server-only`
 * import) and never used to serve user-facing reads.
 */
export function createAdminClient() {
  const { url } = publicSupabaseEnv();
  return createSupabaseClient<Database>(url, serviceRoleKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
