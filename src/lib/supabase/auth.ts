import "server-only";

import { cache } from "react";

import { createClient } from "./server";

/**
 * Request-scoped Supabase client and signed-in user.
 *
 * React `cache` deduplicates this across a layout and its page (and every
 * other Server Component in the same render), so one navigation costs one
 * session check instead of one per component. Never share the result across
 * requests - `cache` is scoped to a single server render.
 */
export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
});
