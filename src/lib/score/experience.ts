import type { Role } from "@/lib/config/schemas";
import type { ParsedResume } from "@/lib/parse/schema";

import { containsWholeWord } from "./keywords";
import { roundScore } from "./schema";

/**
 * min(100, relevantMonths / fullMarksMonths * 100), default full marks 12 (fresher).
 * Keywords are matched as whole words, so a JavaScript job never counts as Java
 * experience (the same rule the keywords component uses).
 */
export function scoreExperience(parsed: ParsedResume, role: Role): number {
  const keywords = role.keywords.map((keyword) => keyword.toLowerCase());

  const relevantMonths = parsed.experience.reduce((sum, job) => {
    const haystack = [job.title, ...job.bullets].join(" ").toLowerCase();
    return keywords.some((keyword) => containsWholeWord(haystack, keyword))
      ? sum + job.months
      : sum;
  }, 0);

  const fullMarks = role.fullMarksMonths ?? 12;
  return roundScore(Math.min(100, (relevantMonths / fullMarks) * 100));
}
