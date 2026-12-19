import { describe, expect, it } from "vitest";

import { GET } from "@/app/api/roles/route";
import { ConfigError, config, getRole, loadConfig } from "@/lib/config";

const validRole = (id = "test-role") => ({
  id,
  title: "Test Role",
  must_skills: ["A", "B", "C"],
  good_skills: ["D"],
  keywords: ["k1", "k2", "k3", "k4", "k5"],
  languages: ["TypeScript"],
  salary_lpa: [4, 10],
  work_mode: ["remote"],
  typical_hours: "flexible",
  workload: "balanced",
});

const validWeights = {
  skills: 0.35,
  projects: 0.2,
  experience: 0.15,
  platform: 0.15,
  keywords: 0.1,
  college: 0.05,
};

const validCollegeTiers = {
  tiers: [
    { score: 100, colleges: ["IIT Bombay"] },
    { score: 70, colleges: ["Some College"] },
  ],
  defaultScore: 50,
};

const validRaw = (overrides: Record<string, unknown> = {}) => ({
  roles: [validRole()],
  weights: validWeights,
  synonyms: { JavaScript: ["js"] },
  collegeTiers: validCollegeTiers,
  ...overrides,
});

function issuesOf(raw: Parameters<typeof loadConfig>[0]): string[] {
  try {
    loadConfig(raw);
    return [];
  } catch (error) {
    if (error instanceof ConfigError) return error.issues;
    throw error;
  }
}

describe("shipped configuration", () => {
  it("loads with 8 or more roles and unique ids", () => {
    expect(config.roles.length).toBeGreaterThanOrEqual(8);
    const ids = config.roles.map((role) => role.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("finds roles by id", () => {
    expect(getRole("backend-dev")?.title).toBe("Backend Developer");
    expect(getRole("nope")).toBeUndefined();
  });
});

describe("loadConfig", () => {
  it("accepts a valid config", () => {
    expect(loadConfig(validRaw()).roles).toHaveLength(1);
  });

  it("rejects weights that do not sum to 1", () => {
    const issues = issuesOf(validRaw({ weights: { ...validWeights, skills: 0.5 } }));
    expect(issues.join("\n")).toMatch(/weights.*sum to 1/);
  });

  it("rejects a role with fewer than 3 must skills", () => {
    const issues = issuesOf(validRaw({ roles: [{ ...validRole(), must_skills: ["A"] }] }));
    expect(issues.join("\n")).toMatch(/at least 3 must skills/);
  });

  it("rejects a role with fewer than 5 keywords", () => {
    const issues = issuesOf(validRaw({ roles: [{ ...validRole(), keywords: ["k1"] }] }));
    expect(issues.join("\n")).toMatch(/at least 5 keywords/);
  });

  it("rejects duplicate role ids", () => {
    const issues = issuesOf(validRaw({ roles: [validRole("dup"), validRole("dup")] }));
    expect(issues.join("\n")).toMatch(/duplicate role id/);
  });

  it("rejects an inverted salary range", () => {
    const issues = issuesOf(validRaw({ roles: [{ ...validRole(), salary_lpa: [10, 4] }] }));
    expect(issues.join("\n")).toMatch(/salary_lpa/);
  });

  it("rejects a role weight override that does not sum to 1", () => {
    const issues = issuesOf(
      validRaw({
        roles: [{ ...validRole(), weights: { ...validWeights, projects: 0.5 } }],
      })
    );
    expect(issues.join("\n")).toMatch(/override/);
  });

  it("rejects college tiers that are not in decreasing score order", () => {
    const issues = issuesOf(
      validRaw({
        collegeTiers: {
          tiers: [
            { score: 70, colleges: ["A"] },
            { score: 100, colleges: ["B"] },
          ],
          defaultScore: 50,
        },
      })
    );
    expect(issues.join("\n")).toMatch(/strictly decreasing/);
  });

  it("lists every broken section at once", () => {
    const issues = issuesOf({
      roles: [{ ...validRole(), must_skills: [] }],
      weights: {},
      synonyms: { JavaScript: "js" },
      collegeTiers: {},
    });
    expect(issues.some((issue) => issue.startsWith("roles"))).toBe(true);
    expect(issues.some((issue) => issue.startsWith("weights"))).toBe(true);
    expect(issues.some((issue) => issue.startsWith("synonyms"))).toBe(true);
    expect(issues.some((issue) => issue.startsWith("collegeTiers"))).toBe(true);
  });
});

describe("GET /api/roles", () => {
  it("returns id and title for every role", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    const body = (await response.json()) as { id: string; title: string }[];
    expect(body).toHaveLength(config.roles.length);
    expect(body[0]).toEqual({ id: config.roles[0]!.id, title: config.roles[0]!.title });
  });
});
