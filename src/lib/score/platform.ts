import type { Role } from "@/lib/config/schemas";
import type { GitHubPlatformData } from "@/lib/platform/types";

import { roundScore } from "./schema";

/**
 * 0.30*relevantRepos + 0.25*activity + 0.20*quality + 0.25*languageMatch (each 0-100)
 */
export function scorePlatform(github: GitHubPlatformData, role: Role): number {
  const relevantRepos = Math.min(100, (github.relevantRepos / 3) * 100);
  const activity = Math.min(100, (github.recentCommits90d / 30) * 100);
  const quality = Math.min(100, github.readmeRatio * 100);

  const totalBytes = Object.values(github.languages).reduce((sum, bytes) => sum + bytes, 0);
  const roleLanguages = new Set(role.languages.map((language) => language.toLowerCase()));
  const relevantBytes = Object.entries(github.languages)
    .filter(([language]) => roleLanguages.has(language.toLowerCase()))
    .reduce((sum, [, bytes]) => sum + bytes, 0);
  const languageMatch = totalBytes === 0 ? 0 : (relevantBytes / totalBytes) * 100;

  return roundScore(0.3 * relevantRepos + 0.25 * activity + 0.2 * quality + 0.25 * languageMatch);
}
