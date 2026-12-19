import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database, Json } from "@/lib/supabase/types";

export type CacheClient = SupabaseClient<Database>;

export const DEFAULT_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Durable cache in Postgres so results survive across serverless instances.
 * Every operation is best-effort: a cache failure must never fail the request.
 */
export async function getCachedJson(
  client: CacheClient,
  userId: string,
  key: string
): Promise<Json | null> {
  try {
    const { data, error } = await client
      .from("llm_cache")
      .select("value, expires_at")
      .eq("user_id", userId)
      .eq("key", key)
      .maybeSingle();
    if (error || !data) return null;
    if (new Date(data.expires_at).getTime() <= Date.now()) return null;
    return data.value;
  } catch {
    return null;
  }
}

export async function setCachedJson(
  client: CacheClient,
  userId: string,
  key: string,
  value: Json,
  ttlMs: number = DEFAULT_CACHE_TTL_MS
): Promise<void> {
  try {
    await client.from("llm_cache").upsert(
      {
        user_id: userId,
        key,
        value,
        expires_at: new Date(Date.now() + ttlMs).toISOString(),
      },
      { onConflict: "user_id,key" }
    );
  } catch {
    // Never fail the request because of the cache.
  }
}
