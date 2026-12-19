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
