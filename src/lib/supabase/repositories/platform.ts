import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  AiUsageInsert,
  Database,
  ImprovementInsert,
  Json,
  ProfileRow,
  ResumeTemplateInsert,
  ResumeTemplateRow,
  SettingRow,
} from "../types";
import { RepositoryError } from "./analyses";

export type PlatformClient = SupabaseClient<Database>;

export type TemplateKind = "resume_templates" | "cover_page_templates";

const MISSING_TABLE = "42P01";
const MISSING_COLUMN = "42703";

function fail(error: { message: string; code?: string }): never {
  if (error.code === MISSING_TABLE || error.code === MISSING_COLUMN) {
    throw new RepositoryError(
      "DATABASE_ERROR",
      "Platform tables are missing or outdated. Run supabase/migrations/0001_platform_tables.sql and 0002_profile_fields.sql in the Supabase SQL Editor."
    );
  }
  throw new RepositoryError("DATABASE_ERROR", error.message);
}

// ------------------------------------------------------------------ profiles
export async function getProfile(client: PlatformClient, userId: string): Promise<ProfileRow | null> {
  const { data, error } = await client.from("profiles").select("*").eq("user_id", userId).maybeSingle();
  if (error) fail(error);
  return data;
}

export interface ProfileInput {
  userId: string;
  fullName?: string;
  role?: "user" | "admin";
  avatarUrl?: string;
  phone?: string;
  location?: string;
  headline?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  stackoverflowUrl?: string;
  instagramUrl?: string;
  xUrl?: string;
  websiteUrl?: string;
}

export async function upsertProfile(
  client: PlatformClient,
  input: ProfileInput
): Promise<ProfileRow> {
  const { data, error } = await client
    .from("profiles")
    .upsert(
      {
        user_id: input.userId,
        ...(input.fullName !== undefined ? { full_name: input.fullName } : {}),
        ...(input.role ? { role: input.role } : {}),
        ...(input.avatarUrl !== undefined ? { avatar_url: input.avatarUrl } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.location !== undefined ? { location: input.location } : {}),
        ...(input.headline !== undefined ? { headline: input.headline } : {}),
        ...(input.linkedinUrl !== undefined ? { linkedin_url: input.linkedinUrl } : {}),
        ...(input.githubUrl !== undefined ? { github_url: input.githubUrl } : {}),
        ...(input.stackoverflowUrl !== undefined
          ? { stackoverflow_url: input.stackoverflowUrl }
          : {}),
        ...(input.instagramUrl !== undefined ? { instagram_url: input.instagramUrl } : {}),
        ...(input.xUrl !== undefined ? { x_url: input.xUrl } : {}),
        ...(input.websiteUrl !== undefined ? { website_url: input.websiteUrl } : {}),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    )
    .select("*")
    .single();
  if (error) fail(error);
  return data;
}

export async function listProfiles(client: PlatformClient): Promise<ProfileRow[]> {
  const { data, error } = await client
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) fail(error);
  return data;
}

export async function setProfileRole(
  client: PlatformClient,
  userId: string,
  role: "user" | "admin"
): Promise<void> {
  const { error } = await client.from("profiles").update({ role }).eq("user_id", userId);
  if (error) fail(error);
}

// ----------------------------------------------------------------- templates
export async function listTemplates(
  client: PlatformClient,
  kind: TemplateKind,
  options: { publishedOnly?: boolean } = {}
): Promise<ResumeTemplateRow[]> {
  let query = client.from(kind).select("*").order("updated_at", { ascending: false });
  if (options.publishedOnly) query = query.eq("is_published", true);
  const { data, error } = await query;
  if (error) fail(error);
  return data;
}

export async function getTemplate(
  client: PlatformClient,
  kind: TemplateKind,
  id: string
): Promise<ResumeTemplateRow | null> {
  const { data, error } = await client.from(kind).select("*").eq("id", id).maybeSingle();
  if (error) fail(error);
  return data;
}

export async function createTemplate(
  client: PlatformClient,
  kind: TemplateKind,
  input: ResumeTemplateInsert
): Promise<ResumeTemplateRow> {
  const { data, error } = await client.from(kind).insert(input).select("*").single();
  if (error) fail(error);
  return data;
}

export async function updateTemplate(
  client: PlatformClient,
  kind: TemplateKind,
  id: string,
  patch: Partial<ResumeTemplateInsert>
): Promise<ResumeTemplateRow> {
  const { data, error } = await client
    .from(kind)
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .single();
  if (error) fail(error);
  return data;
}

export async function deleteTemplate(
  client: PlatformClient,
  kind: TemplateKind,
  id: string
): Promise<void> {
  const { error } = await client.from(kind).delete().eq("id", id);
  if (error) fail(error);
}

// ------------------------------------------------------------ usage/history
export async function recordAiUsage(client: PlatformClient, input: AiUsageInsert): Promise<void> {
  const { error } = await client.from("ai_usage_stats").insert(input);
  if (error) fail(error);
}

export async function recordImprovement(
  client: PlatformClient,
  input: ImprovementInsert
): Promise<void> {
  const { error } = await client.from("resume_improvement_history").insert(input);
  if (error) fail(error);
}

export async function listImprovements(
  client: PlatformClient,
  userId: string
): Promise<ImprovementInsert[]> {
  const { data, error } = await client
    .from("resume_improvement_history")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) fail(error);
  return data;
}

export async function recordActivity(
  client: PlatformClient,
  input: { userId?: string | null; action: string; metadata?: Json }
): Promise<void> {
  const { error } = await client
    .from("application_activity")
    .insert({ user_id: input.userId ?? null, action: input.action, metadata: input.metadata ?? {} });
  if (error) fail(error);
}

// ----------------------------------------------------------------- settings
export async function listSettings(client: PlatformClient): Promise<SettingRow[]> {
  const { data, error } = await client.from("app_settings").select("*").order("key");
  if (error) fail(error);
  return data;
}

export async function setSetting(client: PlatformClient, key: string, value: Json): Promise<void> {
  const { error } = await client
    .from("app_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) fail(error);
}
