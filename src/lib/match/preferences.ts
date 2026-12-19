import { z } from "zod";

import type { Role } from "@/lib/config/schemas";

export const PreferencesSchema = z.object({
  salary: z
    .object({ min: z.number().nonnegative(), unit: z.literal("LPA"), must: z.boolean() })
    .optional(),
  locations: z
    .object({
      cities: z.array(z.string().min(1)),
      remoteOk: z.boolean(),
      must: z.boolean(),
    })
    .optional(),
  hours: z.object({ type: z.enum(["fixed", "flexible", "shift"]), must: z.boolean() }).optional(),
  workload: z
    .object({ level: z.enum(["relaxed", "balanced", "intense"]), must: z.boolean() })
    .optional(),
  github_username: z.string().optional(),
  linkedin_text: z.string().optional(),
});

export type Preferences = z.infer<typeof PreferencesSchema>;

export type PreferenceFactor = "salary" | "location" | "hours" | "workload";
export type PreferenceResult = "meets" | "close" | "fails";

export interface PreferenceCheck {
  factor: PreferenceFactor;
  result: PreferenceResult;
  must: boolean;
}

const CREDIT: Record<PreferenceResult, number> = { meets: 1, close: 0.5, fails: 0 };

/**
 * Blank fields are not applicable, never a penalty:
 * empty city list without remote, or a salary minimum of 0, is dropped.
 */
export function normalisePreferences(input: unknown): Preferences {
  const parsed = PreferencesSchema.parse(input ?? {});
  const result: Preferences = { ...parsed };

  if (result.salary && result.salary.min <= 0) delete result.salary;

  if (result.locations) {
    const cities = result.locations.cities.map((city) => city.trim()).filter(Boolean);
    if (cities.length === 0 && !result.locations.remoteOk) delete result.locations;
    else result.locations = { ...result.locations, cities };
  }

  return result;
}

export function compareSalary(
  preference: NonNullable<Preferences["salary"]>,
  role: Role
): PreferenceResult {
  const [roleMin, roleMax] = role.salary_lpa;
  if (roleMax >= preference.min && roleMin >= preference.min) return "meets";
  if (roleMax >= preference.min) return "close";
  return "fails";
}

export function compareLocation(
  preference: NonNullable<Preferences["locations"]>,
  role: Role
): PreferenceResult {
  const modes = new Set(role.work_mode);
  if (preference.remoteOk && modes.has("remote")) return "meets";
  if (preference.remoteOk && modes.has("hybrid")) return "close";
  // Role data has no city, so a city preference can only be checked loosely.
  if (!preference.remoteOk && preference.cities.length > 0 && modes.has("onsite")) return "meets";
  if (!preference.remoteOk && modes.has("hybrid")) return "close";
  return "fails";
}

export function compareHours(
  preference: NonNullable<Preferences["hours"]>,
  role: Role
): PreferenceResult {
  if (preference.type === role.typical_hours) return "meets";
  const pair = new Set([preference.type, role.typical_hours]);
  if (pair.has("shift") && pair.has("fixed")) return "fails";
  return "close";
}

const WORKLOAD_ORDER = { relaxed: 0, balanced: 1, intense: 2 } as const;

export function compareWorkload(
  preference: NonNullable<Preferences["workload"]>,
  role: Role
): PreferenceResult {
  const distance = Math.abs(WORKLOAD_ORDER[preference.level] - WORKLOAD_ORDER[role.workload]);
  if (distance === 0) return "meets";
  if (distance === 1) return "close";
  return "fails";
}

export function evaluatePreferences(role: Role, preferences?: Preferences | null): PreferenceCheck[] {
  if (!preferences) return [];
  const checks: PreferenceCheck[] = [];
  if (preferences.salary) {
    checks.push({
      factor: "salary",
      result: compareSalary(preferences.salary, role),
      must: preferences.salary.must,
    });
  }
  if (preferences.locations) {
    checks.push({
      factor: "location",
      result: compareLocation(preferences.locations, role),
      must: preferences.locations.must,
    });
  }
  if (preferences.hours) {
    checks.push({
      factor: "hours",
      result: compareHours(preferences.hours, role),
      must: preferences.hours.must,
    });
  }
  if (preferences.workload) {
    checks.push({
      factor: "workload",
      result: compareWorkload(preferences.workload, role),
      must: preferences.workload.must,
    });
  }
  return checks;
}

/** Average of applicable results * 100; null when nothing applies. */
export function preferenceFit(checks: PreferenceCheck[]): number | null {
  if (checks.length === 0) return null;
  const total = checks.reduce((sum, check) => sum + CREDIT[check.result], 0);
  return Math.round((total / checks.length) * 100);
}
