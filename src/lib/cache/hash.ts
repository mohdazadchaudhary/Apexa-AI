import { createHash } from "node:crypto";

/** Stable hash of normalised resume text: same input, same hash, same cached result. */
export function hashResumeText(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}
