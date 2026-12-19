import type { User } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/server";

export interface Session {
  supabase: Awaited<ReturnType<typeof createClient>>;
  user: User;
}

/** Route-handler helper: the signed-in user plus a request-scoped client. */
export async function getSessionUser(): Promise<Session | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user ? { supabase, user } : null;
}
