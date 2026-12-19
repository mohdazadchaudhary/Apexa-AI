import { describe, expect, it } from "vitest";

import type { Role } from "@/lib/config/schemas";
import {
  compareHours,
  compareLocation,
  compareSalary,
  compareWorkload,
  matchRoles,
  normalisePreferences,
  preferenceFit,
  type PreferenceCheck,
} from "@/lib/match";

const baseRole: Role = {
  id: "r1",
  title: "Role One",
  must_skills: ["A", "B", "C"],
  good_skills: [],
  keywords: ["k1", "k2", "k3", "k4", "k5"],
  languages: [],
  salary_lpa: [5, 10],
  work_mode: ["hybrid"],
  typical_hours: "fixed",
  workload: "balanced",
};

const makeRole = (overrides: Partial<Role> = {}): Role => ({ ...baseRole, ...overrides });

describe("normalisePreferences", () => {
  it("treats blank fields as not applicable", () => {
    expect(
      normalisePreferences({
        salary: { min: 0, unit: "LPA", must: true },
        locations: { cities: ["  "], remoteOk: false, must: true },
      })
    ).toEqual({});
  });

  it("keeps and trims real values", () => {
    const prefs = normalisePreferences({
      locations: { cities: [" Mumbai "], remoteOk: true, must: false },
    });
    expect(prefs.locations).toEqual({ cities: ["Mumbai"], remoteOk: true, must: false });
  });

  it("rejects malformed input", () => {
    expect(() => normalisePreferences({ hours: { type: "night" } })).toThrow();
  });
});

describe("factor comparers", () => {
  it("salary: meets / close / fails", () => {
    const pref = { min: 7, unit: "LPA" as const, must: false };
    expect(compareSalary(pref, makeRole({ salary_lpa: [8, 12] }))).toBe("meets");
    expect(compareSalary(pref, makeRole({ salary_lpa: [5, 9] }))).toBe("close");
    expect(compareSalary(pref, makeRole({ salary_lpa: [3, 6] }))).toBe("fails");
  });

  it("location: remote wanted", () => {
    const pref = { cities: [], remoteOk: true, must: false };
    expect(compareLocation(pref, makeRole({ work_mode: ["remote"] }))).toBe("meets");
    expect(compareLocation(pref, makeRole({ work_mode: ["hybrid"] }))).toBe("close");
    expect(compareLocation(pref, makeRole({ work_mode: ["onsite"] }))).toBe("fails");
  });

  it("location: city wanted", () => {
    const pref = { cities: ["Mumbai"], remoteOk: false, must: false };
    expect(compareLocation(pref, makeRole({ work_mode: ["onsite"] }))).toBe("meets");
    expect(compareLocation(pref, makeRole({ work_mode: ["hybrid"] }))).toBe("close");
    expect(compareLocation(pref, makeRole({ work_mode: ["remote"] }))).toBe("fails");
  });

  it("hours: equal meets, flexible/fixed close, shift/fixed fails", () => {
    expect(
      compareHours({ type: "fixed", must: false }, makeRole({ typical_hours: "fixed" }))
    ).toBe("meets");
    expect(
      compareHours({ type: "flexible", must: false }, makeRole({ typical_hours: "fixed" }))
    ).toBe("close");
    expect(
      compareHours({ type: "shift", must: false }, makeRole({ typical_hours: "fixed" }))
    ).toBe("fails");
    expect(
      compareHours({ type: "flexible", must: false }, makeRole({ typical_hours: "shift" }))
    ).toBe("close");
  });

  it("workload: distance decides", () => {
    expect(
      compareWorkload({ level: "balanced", must: false }, makeRole({ workload: "balanced" }))
    ).toBe("meets");
    expect(
      compareWorkload({ level: "relaxed", must: false }, makeRole({ workload: "balanced" }))
    ).toBe("close");
    expect(
      compareWorkload({ level: "relaxed", must: false }, makeRole({ workload: "intense" }))
    ).toBe("fails");
  });
});

describe("preferenceFit", () => {
  it("is null with no applicable factor", () => {
    expect(preferenceFit([])).toBeNull();
  });

  it("averages meets=1, close=0.5, fails=0", () => {
    const checks: PreferenceCheck[] = [
      { factor: "salary", result: "meets", must: false },
      { factor: "hours", result: "close", must: false },
    ];
    expect(preferenceFit(checks)).toBe(75);
  });
});

describe("matchRoles", () => {
  const candidates = [
    { role: makeRole({ id: "a", title: "Alpha", salary_lpa: [3, 6] }), profileFit: 90 },
    { role: makeRole({ id: "b", title: "Beta", salary_lpa: [8, 14] }), profileFit: 80 },
    { role: makeRole({ id: "c", title: "Gamma", salary_lpa: [6, 9] }), profileFit: 70 },
    { role: makeRole({ id: "d", title: "Delta", salary_lpa: [5, 20] }), profileFit: 60 },
  ];

  it("ranks by 0.8*profile + 0.2*preference and returns the top 3", () => {
    const prefs = normalisePreferences({ salary: { min: 7, unit: "LPA", must: true } });
    const top = matchRoles(candidates, prefs);
    // Beta meets (84), Gamma close (66), Delta close (58); Alpha fails the must-have.
    expect(top.map((role) => role.roleId)).toEqual(["b", "c", "d"]);
    expect(top[0]?.rankingScore).toBe(84);
  });

  it("excludes a role that fails a must-have (AC-04)", () => {
    const prefs = normalisePreferences({ salary: { min: 7, unit: "LPA", must: true } });
    const alpha = matchRoles(candidates, prefs).find((role) => role.roleId === "a");
    expect(alpha?.excluded ?? false).toBe(false); // not in the top 3 anymore
    const all = matchRoles(candidates, prefs);
    expect(all.some((role) => role.roleId === "a")).toBe(false);
  });

  it("does not exclude when the failing factor is not must-have", () => {
    const prefs = normalisePreferences({ salary: { min: 7, unit: "LPA", must: false } });
    const top = matchRoles(candidates, prefs);
    expect(top.map((role) => role.roleId)).toContain("a");
  });

  it("falls back to the closest excluded roles with a note (IT-06)", () => {
    const prefs = normalisePreferences({ salary: { min: 100, unit: "LPA", must: true } });
    const top = matchRoles(candidates, prefs);
    expect(top).toHaveLength(3);
    expect(top.every((role) => role.excluded)).toBe(true);
    expect(top.every((role) => role.note?.includes("Closest match"))).toBe(true);
  });

  it("breaks ties by title", () => {
    const tied = [
      { role: makeRole({ id: "z", title: "Zeta" }), profileFit: 50 },
      { role: makeRole({ id: "a", title: "Alpha" }), profileFit: 50 },
    ];
    expect(matchRoles(tied, {}).map((role) => role.roleId)).toEqual(["a", "z"]);
  });

  it("leaves the score untouched when no preference applies (AC-05)", () => {
    const top = matchRoles(candidates, {});
    expect(top[0]?.preferenceFit).toBeNull();
    expect(top[0]?.rankingScore).toBe(90);
    expect(top.every((role) => !role.excluded)).toBe(true);
  });
});
