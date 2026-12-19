import { config } from "@/lib/config";
import {
  SCORE_COMPONENTS,
  type Role,
  type ScoreComponent,
  type Weights,
} from "@/lib/config/schemas";
import { canonicalSkill } from "@/lib/parse/normalise-skills";
import type { ParsedResume, SkillCategory } from "@/lib/parse/schema";
import type { PlatformData } from "@/lib/platform/types";

import { scoreCollege } from "./college";
import { scoreExperience } from "./experience";
import { scoreKeywords } from "./keywords";
import { scorePlatform } from "./platform";
import { scoreProjects } from "./projects";
import {
  clampScore,
  roundScore,
  type SkillCategoryScore,
  type Scores,
} from "./schema";
import { scoreSkills } from "./skills";
import { resolveWeights } from "./weights";

export * from "./schema";
export { scoreSkills } from "./skills";
export { scoreProjects } from "./projects";
export { scoreExperience } from "./experience";
export { scoreKeywords, containsWholeWord } from "./keywords";
export { scoreCollege } from "./college";
export { scorePlatform } from "./platform";
export { resolveWeights } from "./weights";

export interface ScoreInput {
  parsed: ParsedResume;
  /** Normalised resume text - used for keyword matching. */
  resumeText: string;
  role: Role;
  platform?: PlatformData | null;
  weights?: Weights;
  collegeTiers?: typeof config.collegeTiers;
}

/** The weighted sum shared by the profile fit and the report (docs/05 worked example = 66). */
export function weightedProfileFit(
  components: Record<ScoreComponent, number>,
  weights: Weights
): number {
  const total = SCORE_COMPONENTS.reduce(
    (sum, component) => sum + components[component] * weights[component],
    0
  );
  return roundScore(total);
}

/** Radar-chart data: how role-relevant the resume's skills are per category (heuristic, UI only). */
export function skillCategoryScores(
  parsed: ParsedResume,
  role: Role
): SkillCategoryScore[] {
  const must = new Set(role.must_skills.map((skill) => canonicalSkill(skill).toLowerCase()));
  const good = new Set(role.good_skills.map((skill) => canonicalSkill(skill).toLowerCase()));

  const byCategory = new Map<SkillCategory, number[]>();
  for (const skill of parsed.skills) {
    const key = canonicalSkill(skill.name).toLowerCase();
    const value = must.has(key) ? 100 : good.has(key) ? 75 : 40;
    const values = byCategory.get(skill.category) ?? [];
    values.push(value);
    byCategory.set(skill.category, values);
  }

  return [...byCategory.entries()].map(([category, values]) => ({
    category,
    score: Math.round(values.reduce((sum, value) => sum + value, 0) / values.length),
  }));
}

export function scoreProfile(input: ScoreInput): Scores {
  const { parsed, resumeText, role } = input;
  const weights = input.weights ?? config.weights;
  const collegeTiers = input.collegeTiers ?? config.collegeTiers;

  const skills = scoreSkills(parsed, role);
  const projects = scoreProjects(parsed, role);
  const experience = scoreExperience(parsed, role);
  const keywords = scoreKeywords(resumeText, role);
  const college = scoreCollege(parsed.college, collegeTiers);
  const github = input.platform?.github;
  const platform = github && !github.error ? scorePlatform(github, role) : null;

  const available = new Set<ScoreComponent>([
    "skills",
    "projects",
    "experience",
    "keywords",
    "college",
  ]);
  if (platform !== null) available.add("platform");

  const weightsUsed = resolveWeights(weights, role, available);
  const components = {
    skills: skills.score,
    projects,
    experience,
    platform,
    keywords: keywords.score,
    college,
  };

  const profileFit = roundScore(
    SCORE_COMPONENTS.reduce(
      (sum, component) => sum + (components[component] ?? 0) * weightsUsed[component],
      0
    )
  );

  return {
    profileFit: clampScore(profileFit),
    components,
    weightsUsed,
    matchedSkills: [...skills.matchedMust, ...skills.matchedGood],
    missingMustSkills: skills.missingMust,
    missingGoodSkills: skills.missingGood,
    matchedKeywords: keywords.matched,
    missingKeywords: keywords.missing,
  };
}
