import type { Role } from "@/lib/config/schemas";
import { canonicalSkill } from "@/lib/parse/normalise-skills";
import type { ParsedResume } from "@/lib/parse/schema";

import { roundScore } from "./schema";

export interface SkillScoreResult {
  score: number;
  matchedMust: string[];
  missingMust: string[];
  matchedGood: string[];
  missingGood: string[];
}

/** "Java or Node.js" counts when either alternative is present. */
function matchesRequirement(requirement: string, resumeSkills: ReadonlySet<string>): boolean {
  return requirement
    .split(/\s+or\s+/i)
    .some((alternative) => resumeSkills.has(canonicalSkill(alternative).toLowerCase()));
}

/** (1.0*matchedMust + 0.5*matchedGood) / (totalMust + 0.5*totalGood) * 100 */
export function scoreSkills(parsed: ParsedResume, role: Role): SkillScoreResult {
  const resumeSkills = new Set(
    parsed.skills.map((skill) => canonicalSkill(skill.name).toLowerCase())
  );

  const matchedMust = role.must_skills.filter((skill) => matchesRequirement(skill, resumeSkills));
  const missingMust = role.must_skills.filter((skill) => !matchesRequirement(skill, resumeSkills));
  const matchedGood = role.good_skills.filter((skill) => matchesRequirement(skill, resumeSkills));
  const missingGood = role.good_skills.filter((skill) => !matchesRequirement(skill, resumeSkills));

  const denominator = role.must_skills.length + 0.5 * role.good_skills.length;
  const score =
    denominator === 0 ? 0 : ((matchedMust.length + 0.5 * matchedGood.length) / denominator) * 100;

  return { score: roundScore(score), matchedMust, missingMust, matchedGood, missingGood };
}
