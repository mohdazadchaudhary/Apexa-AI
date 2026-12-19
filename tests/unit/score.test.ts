import { describe, expect, it } from "vitest";

import type { Role } from "@/lib/config/schemas";
import { config } from "@/lib/config";
import type { ParsedResume } from "@/lib/parse/schema";
import {
  scoreCollege,
  scoreExperience,
  scoreKeywords,
  scorePlatform,
  scoreProfile,
  scoreProjects,
  scoreSkills,
  weightedProfileFit,
} from "@/lib/score";
import { resolveWeights } from "@/lib/score/weights";

const role: Role = {
  id: "test-role",
  title: "Test Role",
  must_skills: ["React", "SQL"],
  good_skills: ["TypeScript"],
  keywords: ["API", "dashboard"],
  languages: ["TypeScript"],
  salary_lpa: [4, 10],
  work_mode: ["remote"],
  typical_hours: "flexible",
  workload: "balanced",
};

const parsed: ParsedResume = {
  college: "Viva Institute of Technology",
  cgpa: 8.5,
  skills: [
    { name: "React", category: "frontend" },
    { name: "SQL", category: "backend" },
    { name: "Figma", category: "design" },
  ],
  experience: [
    { title: "Backend Intern", months: 6, bullets: ["Built API endpoints"] },
    { title: "Sales Assistant", months: 12, bullets: ["Customer support"] },
  ],
  projects: [
    {
      name: "Dashboard",
      tech: ["React", "SQL"],
      bullets: ["Cut load time 40%"],
      has_metrics: true,
      link: "https://github.com/x/y",
    },
  ],
  education: [],
  certifications: [],
  links: {},
};

const resumeText =
  "React and SQL developer. Built an API and a dashboard. TypeScript throughout.";

describe("scoreSkills", () => {
  it("is 100 when every must skill matches", () => {
    const result = scoreSkills(parsed, { ...role, good_skills: [] });
    expect(result.score).toBe(100);
    expect(result.missingMust).toEqual([]);
  });

  it("is 0 when nothing matches", () => {
    const result = scoreSkills({ ...parsed, skills: [] }, role);
    expect(result.score).toBe(0);
    expect(result.missingMust).toEqual(["React", "SQL"]);
  });

  it("counts good skills at half weight", () => {
    const result = scoreSkills(
      { ...parsed, skills: [{ name: "TypeScript", category: "frontend" }] },
      { ...role, must_skills: [] }
    );
    // 0.5 / (0 + 0.5*1) = 100
    expect(result.score).toBe(100);
  });

  it("returns 0 for an empty role", () => {
    const result = scoreSkills(parsed, { ...role, must_skills: [], good_skills: [] });
    expect(result.score).toBe(0);
  });

  it("accepts either alternative of an 'or' requirement", () => {
    const result = scoreSkills(
      { ...parsed, skills: [{ name: "Node.js", category: "backend" }] },
      { ...role, must_skills: ["Java or Node.js"], good_skills: [] }
    );
    expect(result.score).toBe(100);
  });

  it("matches synonyms case-insensitively", () => {
    const result = scoreSkills(
      { ...parsed, skills: [{ name: "reactjs", category: "frontend" }] },
      { ...role, must_skills: ["React"], good_skills: [] }
    );
    expect(result.score).toBe(100);
  });
});

describe("scoreProjects", () => {
  it("is 0 without projects", () => {
    expect(scoreProjects({ ...parsed, projects: [] }, role)).toBe(0);
  });

  it("rewards metrics and links", () => {
    const base = { ...parsed.projects[0]!, has_metrics: false, link: undefined };
    const plain = scoreProjects({ ...parsed, projects: [base] }, role);
    const withExtras = scoreProjects({ ...parsed, projects: [parsed.projects[0]!] }, role);
    expect(withExtras).toBeGreaterThan(plain);
  });

  it("caps at 100", () => {
    const strong = {
      name: "P",
      tech: ["React", "SQL", "TypeScript"],
      bullets: [],
      has_metrics: true,
      link: "https://x.dev",
    };
    expect(scoreProjects({ ...parsed, projects: [strong, strong, strong] }, role)).toBeLessThanOrEqual(
      100
    );
  });
});

describe("scoreExperience", () => {
  it("is 0 without relevant experience", () => {
    expect(scoreExperience({ ...parsed, experience: [] }, role)).toBe(0);
  });

  it("caps at 100 when well over full marks", () => {
    const many = [{ title: "API work", months: 120, bullets: [] }];
    expect(scoreExperience({ ...parsed, experience: many }, role)).toBe(100);
  });

  it("counts only jobs whose title or bullets mention role keywords", () => {
    // 6 relevant months (API) of 12 for full marks -> 50
    expect(scoreExperience(parsed, role)).toBe(50);
  });

  it("does not count JavaScript work as Java experience (whole-word match)", () => {
    const jsDev = {
      ...parsed,
      experience: [{ title: "JavaScript Developer", months: 36, bullets: ["Built web apps"] }],
    };
    expect(scoreExperience(jsDev, { ...role, keywords: ["Java"] })).toBe(0);
  });

  it("still counts a real Java job", () => {
    const javaDev = {
      ...parsed,
      experience: [{ title: "Java Developer", months: 24, bullets: [] }],
    };
    expect(scoreExperience(javaDev, { ...role, keywords: ["Java"] })).toBe(100);
  });
});

describe("scoreKeywords", () => {
  it("matches phrases case-insensitively", () => {
    const result = scoreKeywords("built an api and a DASHBOARD", role);
    expect(result.score).toBe(100);
    expect(result.matched).toEqual(["API", "dashboard"]);
  });

  it("does not match partial words", () => {
    const result = scoreKeywords("reactive programming", { ...role, keywords: ["React"] });
    expect(result.score).toBe(0);
  });
});

describe("scoreCollege", () => {
  const tiers = {
    tiers: [
      { score: 100, colleges: ["IIT Bombay"] },
      { score: 70, colleges: ["Viva Institute of Technology"] },
    ],
    defaultScore: 50,
  };

  it("returns the tier score for a known college", () => {
    expect(scoreCollege("viva institute of technology, Virar", tiers)).toBe(70);
  });

  it("returns the default for unknown or missing college", () => {
    expect(scoreCollege("Some Other College", tiers)).toBe(50);
    expect(scoreCollege(undefined, tiers)).toBe(50);
  });

  it("recognises the full name of a listed college", () => {
    expect(scoreCollege("Indian Institute of Technology Bombay, Powai", config.collegeTiers)).toBe(
      100
    );
  });
});

describe("scorePlatform", () => {
  it("computes the weighted platform score", () => {
    const github = {
      username: "azad",
      repos: 10,
      languages: { TypeScript: 800, Java: 200 },
      stars: 5,
      recentCommits90d: 30,
      relevantRepos: 3,
      readmeRatio: 1,
    };
    // relevantRepos 100, activity 100, quality 100, languageMatch 80
    // 0.3*100 + 0.25*100 + 0.2*100 + 0.25*80 = 95
    expect(scorePlatform(github, role)).toBe(95);
  });
});

describe("resolveWeights", () => {
  const all = new Set([
    "skills",
    "projects",
    "experience",
    "platform",
    "keywords",
    "college",
  ] as const);

  it("keeps default weights when everything is available", () => {
    const weights = resolveWeights(config.weights, role, all);
    expect(weights.skills).toBeCloseTo(0.35);
    expect(Object.values(weights).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });

  it("drops platform and rescales the rest to sum to 1 when platform is missing", () => {
    const without = new Set([...all].filter((component) => component !== "platform"));
    const weights = resolveWeights(config.weights, role, without);
    expect(weights.platform).toBe(0);
    expect(Object.values(weights).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    expect(weights.skills).toBeCloseTo(0.35 / 0.85);
  });

  it("falls back to the defaults when a role override leaves zero weight for available components", () => {
    const platformOnly = {
      ...role,
      weights: { skills: 0, projects: 0, experience: 0, platform: 1, keywords: 0, college: 0 },
    };
    const without = new Set([...all].filter((component) => component !== "platform"));
    const weights = resolveWeights(config.weights, platformOnly, without);
    expect(Object.values(weights).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    expect(weights.skills).toBeGreaterThan(0);
  });
});

describe("scoreProfile", () => {
  it("computes the documented worked example as 66", () => {
    const components = {
      skills: 80,
      projects: 65,
      experience: 40,
      platform: 70,
      keywords: 55,
      college: 60,
    };
    expect(weightedProfileFit(components, config.weights)).toBe(66);
  });

  it("is deterministic: same input, same output (AC-02)", () => {
    const first = scoreProfile({ parsed, resumeText, role });
    const second = scoreProfile({ parsed, resumeText, role });
    expect(first).toEqual(second);
  });

  it("works without platform data and renormalises weights (AC-07)", () => {
    const result = scoreProfile({ parsed, resumeText, role });
    expect(result.components.platform).toBeNull();
    expect(result.weightsUsed.platform).toBe(0);
    expect(Object.values(result.weightsUsed).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    expect(result.profileFit).toBeGreaterThan(0);
    expect(result.profileFit).toBeLessThanOrEqual(100);
  });

  it("includes platform when GitHub data is present", () => {
    const result = scoreProfile({
      parsed,
      resumeText,
      role,
      platform: {
        github: {
          username: "azad",
          repos: 5,
          languages: { TypeScript: 100 },
          stars: 1,
          recentCommits90d: 15,
          relevantRepos: 2,
          readmeRatio: 0.5,
        },
      },
    });
    expect(result.components.platform).not.toBeNull();
    expect(result.weightsUsed.platform).toBeCloseTo(0.15);
  });

  it("never counts a failed GitHub fetch as platform evidence", () => {
    const result = scoreProfile({
      parsed,
      resumeText,
      role,
      platform: {
        github: {
          username: "missing",
          repos: 0,
          languages: {},
          stars: 0,
          recentCommits90d: 0,
          relevantRepos: 0,
          readmeRatio: 0,
          error: "not found",
        },
      },
    });
    expect(result.components.platform).toBeNull();
  });
});
