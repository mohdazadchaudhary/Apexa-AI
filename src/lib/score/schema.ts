import type { ScoreComponent } from "@/lib/config/schemas";
import type { SkillCategory } from "@/lib/parse/schema";

export interface Scores {
  /** 0-100 for the target role. */
  profileFit: number;
  components: {
    skills: number;
    projects: number;
    experience: number;
    platform: number | null;
    keywords: number;
    college: number;
  };
  weightsUsed: Record<ScoreComponent, number>;
  matchedSkills: string[];
  missingMustSkills: string[];
  missingGoodSkills: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
}

export interface SkillCategoryScore {
  category: SkillCategory;
  score: number;
}

export function clampScore(value: number): number {
  return Math.max(0, Math.min(100, value));
}

export function roundScore(value: number): number {
  return clampScore(Math.round(value));
}
