import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "./types";

export const RESUME_BUCKET = "resumes";

export type StorageClient = SupabaseClient<Database>;

/** `{user_id}/{analysis_id}.{ext}` - matches the owner-only bucket policy. */
export function resumePath(userId: string, analysisId: string, fileName: string): string {
  const extension = fileName.toLowerCase().endsWith(".docx") ? "docx" : "pdf";
  return `${userId}/${analysisId}.${extension}`;
}

export async function uploadResume(
  client: StorageClient,
  args: { userId: string; analysisId: string; fileName: string; buffer: Uint8Array }
): Promise<string> {
  const path = resumePath(args.userId, args.analysisId, args.fileName);
  const { error } = await client.storage
    .from(RESUME_BUCKET)
    .upload(path, args.buffer, { contentType: "application/octet-stream", upsert: false });
  if (error) throw new Error(`Resume upload failed: ${error.message}`);
  return path;
}

export async function removeResume(client: StorageClient, path: string): Promise<void> {
  const { error } = await client.storage.from(RESUME_BUCKET).remove([path]);
  if (error) throw new Error(`Resume delete failed: ${error.message}`);
}

export interface StoredResumeFile {
  name: string;
  size: number;
  buffer: Uint8Array;
}

export async function downloadResume(
  client: StorageClient,
  path: string
): Promise<StoredResumeFile> {
  const { data, error } = await client.storage.from(RESUME_BUCKET).download(path);
  if (error || !data) throw new Error(`Resume download failed: ${error?.message ?? "no data"}`);
  const buffer = new Uint8Array(await data.arrayBuffer());
  return { name: path.split("/").pop() ?? "resume.pdf", size: buffer.byteLength, buffer };
}

export const AVATAR_BUCKET = "avatars";

/** Upload (or replace) the user's avatar in the public bucket; returns its URL. */
export async function uploadAvatar(
  client: StorageClient,
  args: { userId: string; buffer: Uint8Array; contentType: string; extension: string }
): Promise<string> {
  const path = `${args.userId}/avatar.${args.extension}`;
  const { error } = await client.storage
    .from(AVATAR_BUCKET)
    .upload(path, args.buffer, { contentType: args.contentType, upsert: true });
  if (error) throw new Error(`Avatar upload failed: ${error.message}`);
  const { data } = client.storage.from(AVATAR_BUCKET).getPublicUrl(path);
  // Cache-bust so a replaced avatar shows immediately.
  return `${data.publicUrl}?v=${Date.now()}`;
}
