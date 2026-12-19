import { getRole } from "@/lib/config";
import type { TopRole } from "@/lib/match";
import type { ParsedResume } from "@/lib/parse/schema";
import type { PlatformData } from "@/lib/platform/types";
import { skillCategoryScores, type Scores, type SkillCategoryScore } from "@/lib/score";
import type { Suggestions } from "@/lib/suggest";
import type { AnalysisRow } from "@/lib/supabase/types";

/** Chart-ready payload returned by GET /api/analyses/:id (docs/04). */
export interface AnalysisReport {
  roleTitle: string;
  profileFit: number;
  components: Scores["components"];
  weightsUsed: Scores["weightsUsed"];
  skillCategories: SkillCategoryScore[];
  matchedSkills: string[];
  missingMustSkills: string[];
  missingGoodSkills: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
  topRoles: TopRole[];
  suggestions: Suggestions | null;
  suggestionsUnavailable: boolean;
  platform: PlatformData | null;
  fallbackUsed: boolean;
}

export function buildReport(row: AnalysisRow): AnalysisReport | null {
  if (row.status !== "completed" || !row.scores) return null;

  const scores = row.scores as unknown as Scores;
  const role = getRole(row.target_role_id);
  const parsed = row.parsed_resume as unknown as
    | (ParsedResume & { fallbackUsed?: boolean })
    | null;
  const suggestions = row.suggestions as unknown as
    | (Suggestions & { unavailable?: boolean })
    | null;

  return {
    roleTitle: role?.title ?? row.target_role_id,
    profileFit: scores.profileFit,
    components: scores.components,
    weightsUsed: scores.weightsUsed,
    skillCategories: parsed && role ? skillCategoryScores(parsed, role) : [],
    matchedSkills: scores.matchedSkills,
    missingMustSkills: scores.missingMustSkills,
    missingGoodSkills: scores.missingGoodSkills,
    matchedKeywords: scores.matchedKeywords,
    missingKeywords: scores.missingKeywords,
    topRoles: (row.top_roles as unknown as TopRole[]) ?? [],
    suggestions: suggestions && !suggestions.unavailable ? suggestions : null,
    suggestionsUnavailable: Boolean(suggestions?.unavailable),
    platform: (row.platform_data as unknown as PlatformData) ?? null,
    fallbackUsed: Boolean(parsed?.fallbackUsed),
  };
}
