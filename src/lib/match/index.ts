import type { Role } from "@/lib/config/schemas";

import {
  evaluatePreferences,
  preferenceFit,
  type PreferenceCheck,
  type Preferences,
} from "./preferences";

export * from "./preferences";

export interface RoleCandidate {
  role: Role;
  profileFit: number;
}

export interface TopRole {
  roleId: string;
  title: string;
  profileFit: number;
  preferenceFit: number | null;
  rankingScore: number;
  excluded: boolean;
  preferenceChecks: PreferenceCheck[];
  note?: string;
}

const TOP_N = 3;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Locale-independent tie-break so ranking is deterministic everywhere. */
function byRank(a: TopRole, b: TopRole): number {
  if (b.rankingScore !== a.rankingScore) return b.rankingScore - a.rankingScore;
  return a.title < b.title ? -1 : a.title > b.title ? 1 : 0;
}

/**
 * Rank every role by 0.8*profileFit + 0.2*preferenceFit (profileFit alone when
 * no preference applies), excluding must-have failures. Returns the top 3;
 * fills the remainder with the closest excluded roles, flagged with a note.
 */
export function matchRoles(candidates: RoleCandidate[], preferences?: Preferences | null): TopRole[] {
  const evaluated: TopRole[] = candidates.map(({ role, profileFit }) => {
    const preferenceChecks = evaluatePreferences(role, preferences);
    const fit = preferenceFit(preferenceChecks);
    const excluded = preferenceChecks.some((check) => check.must && check.result === "fails");
    const rankingScore = round2(fit === null ? profileFit : 0.8 * profileFit + 0.2 * fit);

    return {
      roleId: role.id,
      title: role.title,
      profileFit,
      preferenceFit: fit,
      rankingScore,
      excluded,
      preferenceChecks,
    };
  });

  const passing = evaluated.filter((role) => !role.excluded).sort(byRank).slice(0, TOP_N);
  if (passing.length === TOP_N) return passing;

  const closest = evaluated
    .filter((role) => role.excluded)
    .sort(byRank)
    .slice(0, TOP_N - passing.length)
    .map((role) => ({
      ...role,
      note: "Closest match - does not meet your must-have requirements",
    }));

  return [...passing, ...closest];
}
