import type { Role } from "@/lib/config/schemas";

import { roundScore } from "./schema";

export interface KeywordScoreResult {
  score: number;
  matched: string[];
  missing: string[];
}

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Whole word or phrase, case-insensitive: "react" does not match "reactive". */
export function containsWholeWord(text: string, phrase: string): boolean {
  const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegExp(phrase)}([^a-z0-9]|$)`, "i");
  return pattern.test(text);
}

/** matchedKeywords / role.keywords.length * 100 */
export function scoreKeywords(text: string, role: Role): KeywordScoreResult {
  const matched = role.keywords.filter((keyword) => containsWholeWord(text, keyword));
  const missing = role.keywords.filter((keyword) => !containsWholeWord(text, keyword));
  const score = role.keywords.length === 0 ? 0 : (matched.length / role.keywords.length) * 100;
  return { score: roundScore(score), matched, missing };
}
