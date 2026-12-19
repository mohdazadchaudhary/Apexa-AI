import { countAnalysesSince, type AnalysesClient } from "@/lib/supabase/repositories/analyses";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
}

/** Per-user limit (default 5 per hour, ANALYSES_PER_HOUR). */
export async function checkRateLimit(
  client: AnalysesClient,
  userId: string,
  perHour: number = Number(process.env.ANALYSES_PER_HOUR ?? 5)
): Promise<RateLimitResult> {
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const used = await countAnalysesSince(client, userId, since);
  return { allowed: used < perHour, remaining: Math.max(0, perHour - used) };
}
