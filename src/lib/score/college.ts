import type { AppConfig } from "@/lib/config";

type CollegeTiers = AppConfig["collegeTiers"];

/** Substring match against the configured tier list; unknown or missing college = default score. */
export function scoreCollege(college: string | undefined, tiers: CollegeTiers): number {
  if (!college) return tiers.defaultScore;
  const needle = college.toLowerCase();
  for (const tier of tiers.tiers) {
    if (tier.colleges.some((name) => needle.includes(name.toLowerCase()))) return tier.score;
  }
  return tiers.defaultScore;
}
