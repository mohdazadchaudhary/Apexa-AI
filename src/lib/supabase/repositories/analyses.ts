import type { SupabaseClient } from "@supabase/supabase-js";

import type { AnalysisRow, Database, Json } from "../types";

export type AnalysesClient = SupabaseClient<Database>;

export const ANALYSIS_STATUSES = [
  "queued",
  "extracting",
  "parsing",
  "enriching",
  "scoring",
  "suggesting",
  "completed",
  "failed",
] as const;

export type AnalysisStatus = (typeof ANALYSIS_STATUSES)[number];

export type RepositoryErrorCode = "NOT_FOUND" | "DATABASE_ERROR";

export class RepositoryError extends Error {
  readonly code: RepositoryErrorCode;

  constructor(code: RepositoryErrorCode, message: string) {
    super(message);
    this.name = "RepositoryError";
    this.code = code;
  }
}

/** PostgREST code returned by `.single()` when no row matches. */
const NO_ROWS = "PGRST116";

export interface CreateAnalysisInput {
  /** Pre-generated id, so the resume can be stored before the row exists. */
  id?: string;
  userId: string;
  targetRoleId: string;
  resumePath?: string;
  resumeHash?: string;
  preferences?: Json;
}

export interface SaveResultInput {
  parsedResume?: Json;
  platformData?: Json;
  scores?: Json;
  topRoles?: Json;
  suggestions?: Json;
}

export type AnalysisSummary = Pick<
  AnalysisRow,
  "id" | "target_role_id" | "status" | "scores" | "error_message" | "created_at"
>;

export async function createAnalysis(
  client: AnalysesClient,
  input: CreateAnalysisInput
): Promise<AnalysisRow> {
  const { data, error } = await client
    .from("analyses")
    .insert({
      ...(input.id ? { id: input.id } : {}),
      user_id: input.userId,
      target_role_id: input.targetRoleId,
      resume_path: input.resumePath ?? null,
      resume_hash: input.resumeHash ?? null,
      preferences: input.preferences ?? null,
      status: "queued",
    })
    .select("*")
    .single();

  if (error) throw new RepositoryError("DATABASE_ERROR", error.message);
  return data;
}

export async function updateStatus(
  client: AnalysesClient,
  id: string,
  userId: string,
  status: AnalysisStatus,
  errorMessage?: string | null
): Promise<AnalysisRow> {
  const { data, error } = await client
    .from("analyses")
    .update({ status, error_message: errorMessage ?? null })
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) {
    if (error.code === NO_ROWS) throw new RepositoryError("NOT_FOUND", "Analysis not found");
    throw new RepositoryError("DATABASE_ERROR", error.message);
  }
  return data;
}

export async function saveResult(
  client: AnalysesClient,
  id: string,
  userId: string,
  result: SaveResultInput
): Promise<AnalysisRow> {
  const patch: Database["public"]["Tables"]["analyses"]["Update"] = {};
  if (result.parsedResume !== undefined) patch.parsed_resume = result.parsedResume;
  if (result.platformData !== undefined) patch.platform_data = result.platformData;
  if (result.scores !== undefined) patch.scores = result.scores;
  if (result.topRoles !== undefined) patch.top_roles = result.topRoles;
  if (result.suggestions !== undefined) patch.suggestions = result.suggestions;

  const { data, error } = await client
    .from("analyses")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) {
    if (error.code === NO_ROWS) throw new RepositoryError("NOT_FOUND", "Analysis not found");
    throw new RepositoryError("DATABASE_ERROR", error.message);
  }
  return data;
}

export async function getAnalysis(
  client: AnalysesClient,
  id: string,
  userId: string
): Promise<AnalysisRow | null> {
  const { data, error } = await client
    .from("analyses")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw new RepositoryError("DATABASE_ERROR", error.message);
  return data;
}

export async function listAnalyses(
  client: AnalysesClient,
  userId: string
): Promise<AnalysisSummary[]> {
  const { data, error } = await client
    .from("analyses")
    .select("id, target_role_id, status, scores, error_message, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new RepositoryError("DATABASE_ERROR", error.message);
  return data;
}

export async function deleteAnalysis(
  client: AnalysesClient,
  id: string,
  userId: string
): Promise<void> {
  const { data, error } = await client
    .from("analyses")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .select("id");

  if (error) throw new RepositoryError("DATABASE_ERROR", error.message);
  if (!data || data.length === 0) throw new RepositoryError("NOT_FOUND", "Analysis not found");
}

export async function countAnalysesSince(
  client: AnalysesClient,
  userId: string,
  sinceIso: string
): Promise<number> {
  const { count, error } = await client
    .from("analyses")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", sinceIso);

  if (error) throw new RepositoryError("DATABASE_ERROR", error.message);
  return count ?? 0;
}

export async function setResumeHash(
  client: AnalysesClient,
  id: string,
  userId: string,
  hash: string
): Promise<void> {
  const { error } = await client
    .from("analyses")
    .update({ resume_hash: hash })
    .eq("id", id)
    .eq("user_id", userId);

  if (error) throw new RepositoryError("DATABASE_ERROR", error.message);
}
