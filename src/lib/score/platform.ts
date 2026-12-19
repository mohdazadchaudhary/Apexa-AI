import type { Role } from "@/lib/config/schemas";
import type { GitHubPlatformData } from "@/lib/platform/types";

import { roundScore } from "./schema";

/**
 * 0.30*relevantRepos + 0.25*activity + 0.20*quality + 0.25*languageMatch (each 0-100)
 * per docs/05-SCORING.md
 */
export function scorePlatform(github: GitHubPlatformData, role: Role): number {
  const roleLanguages = new Set(role.languages.map((language) => language.toLowerCase()));

  // relevantRepos: repos in the role's languages, capped at 3 for full marks
  const relevantRepoCount = Object.entries(github.languages).reduce(
    (count, [language]) =>
      roleLanguages.has(language.toLowerCase()) ? count + (github.languages[language] ?? 0) : count,
    0
  );
  const relevantRepos = Math.min(100, (relevantRepoCount / 3) * 100);

  const activity = Math.min(100, (github.recentCommits90d / 30) * 100);
  const quality = Math.min(100, github.readmeRatio * 100);

  const totalRepos = Object.values(github.languages).reduce((sum, c) => sum + c, 0);
  const relevantBytes = Object.entries(github.languages)
    .filter(([language]) => roleLanguages.has(language.toLowerCase()))
    .reduce((sum, [, c]) => sum + c, 0);
  const languageMatch = totalRepos === 0 ? 0 : (relevantBytes / totalRepos) * 100;

  return roundScore(0.3 * relevantRepos + 0.25 * activity + 0.2 * quality + 0.25 * languageMatch);
}
