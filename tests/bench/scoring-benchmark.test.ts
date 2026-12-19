import { describe, expect, it } from "vitest";

import { config } from "@/lib/config";
import type { Role, ScoreComponent, Weights } from "@/lib/config/schemas";
import type { ParsedResume } from "@/lib/parse/schema";
import {
  resolveWeights,
  scoreExperience,
  scoreProfile,
  weightedProfileFit,
} from "@/lib/score";

/**
 * Scoring benchmark: runs the pre-change reference implementations and the
 * current ones over one shared fixture dataset, so every scoring change is
 * backed by a before/after measurement instead of a hunch.
 *
 * The legacy functions below are frozen copies of the code as it was before
 * the change; do not "fix" them - they are the baseline.
 */

function legacyExperience(parsed: ParsedResume, role: Role): number {
  const keywords = role.keywords.map((keyword) => keyword.toLowerCase());
  const relevantMonths = parsed.experience.reduce((sum, job) => {
    const haystack = [job.title, ...job.bullets].join(" ").toLowerCase();
    return keywords.some((keyword) => haystack.includes(keyword)) ? sum + job.months : sum;
  }, 0);
  const fullMarks = role.fullMarksMonths ?? 12;
  return Math.round(Math.min(100, (relevantMonths / fullMarks) * 100));
}

function legacyResolveWeights(
  defaults: Weights,
  role: Role | undefined,
  available: ReadonlySet<ScoreComponent>
): Record<ScoreComponent, number> {
  const base = {} as Record<ScoreComponent, number>;
  for (const component of Object.keys(defaults) as ScoreComponent[]) {
    base[component] = role?.weights?.[component] ?? defaults[component];
  }
  const usable = (Object.keys(defaults) as ScoreComponent[]).filter((c) => available.has(c));
  const total = usable.reduce((sum, c) => sum + base[c], 0);
  const weights = {} as Record<ScoreComponent, number>;
  for (const component of Object.keys(defaults) as ScoreComponent[]) {
    weights[component] = usable.includes(component) && total > 0 ? base[component] / total : 0;
  }
  return weights;
}

const baseResume: ParsedResume = {
  college: "Viva Institute of Technology",
  cgpa: 8.5,
  skills: [
    { name: "React", category: "frontend" },
    { name: "SQL", category: "backend" },
  ],
  experience: [{ title: "Backend Intern", months: 6, bullets: ["Built API endpoints"] }],
  projects: [
    {
      name: "Dashboard",
      tech: ["React", "SQL"],
      bullets: ["Cut load time 40%"],
      has_metrics: true,
      link: "https://github.com/x/y",
    },
  ],
  education: [{ degree: "B.Tech Computer Engineering", year: 2024 }],
  certifications: [],
  links: {},
};

const makeResume = (overrides: Partial<ParsedResume> = {}): ParsedResume => ({
  ...baseResume,
  ...overrides,
});

const javaRole: Role = {
  id: "java-role",
  title: "Java Developer",
  must_skills: ["Java", "SQL", "Git"],
  good_skills: ["Spring"],
  keywords: ["Java", "backend"],
  languages: ["Java"],
  salary_lpa: [4, 10],
  work_mode: ["onsite"],
  typical_hours: "fixed",
  workload: "balanced",
};

/** Fixture dataset: formats, missing sections, duplicates, synonyms, collisions, lengths. */
const resumes: { name: string; parsed: ParsedResume; text: string }[] = [
  { name: "empty", parsed: makeResume({ skills: [], experience: [], projects: [], education: [] }), text: "" },
  { name: "short-fresher", parsed: makeResume({ experience: [], projects: [] }), text: "React and SQL." },
  { name: "typical", parsed: makeResume(), text: "React SQL API dashboard TypeScript." },
  {
    name: "duplicate-skills",
    parsed: makeResume({
      skills: [
        { name: "React", category: "frontend" },
        { name: "react", category: "frontend" },
        { name: "ReactJS", category: "frontend" },
      ],
    }),
    text: "React React React.",
  },
  {
    name: "synonym-skills",
    parsed: makeResume({ skills: [{ name: "reactjs", category: "frontend" }] }),
    text: "reactjs",
  },
  {
    name: "collision-javascript-title",
    parsed: makeResume({
      experience: [{ title: "JavaScript Developer", months: 36, bullets: ["Built web apps"] }],
    }),
    text: "JavaScript Developer",
  },
  {
    name: "unrelated-experience",
    parsed: makeResume({
      experience: [{ title: "Sales Assistant", months: 24, bullets: ["Customer support"] }],
    }),
    text: "Sales assistant",
  },
  {
    name: "long-resume",
    parsed: makeResume({
      skills: Array.from({ length: 40 }, (_, i) => ({
        name: `Skill ${i % 12}`,
        category: "other" as const,
      })),
      experience: Array.from({ length: 8 }, () => ({
        title: "Java backend engineer",
        months: 24,
        bullets: ["Shipped services"],
      })),
      projects: Array.from({ length: 6 }, (_, i) => ({
        name: `P${i}`,
        tech: ["Java", "SQL"],
        bullets: ["Improved p95 by 20%"],
        has_metrics: true,
        link: "https://x.dev",
      })),
    }),
    text: "Java SQL ".repeat(500),
  },
];

const roles: Role[] = [config.roles[0]!, config.roles[1]!, javaRole];

/** Seeded LCG so the random property checks are reproducible. */
function lcg(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe("scoring benchmark", () => {
  it("experience: whole-word matching never scores higher than substring matching", () => {
    const rows = resumes.map(({ name, parsed }) => ({
      fixture: name,
      legacy: legacyExperience(parsed, javaRole),
      current: scoreExperience(parsed, javaRole),
    }));
    console.table(rows);

    for (const row of rows) {
      expect(row.current).toBeLessThanOrEqual(row.legacy);
    }
    // The JavaScript title must stop counting as Java experience...
    const collision = rows.find((row) => row.fixture === "collision-javascript-title")!;
    expect(collision.legacy).toBe(100);
    expect(collision.current).toBe(0);
    // ...while a genuine Java job is still fully counted.
    const long = rows.find((row) => row.fixture === "long-resume")!;
    expect(long.legacy).toBe(long.current);
  });

  it("weights: the pathological override no longer zeroes the whole score", () => {
    const platformOnlyRole: Role = {
      ...javaRole,
      weights: { skills: 0, projects: 0, experience: 0, platform: 1, keywords: 0, college: 0 },
    };
    const withoutPlatform = new Set<ScoreComponent>([
      "skills",
      "projects",
      "experience",
      "keywords",
      "college",
    ]);

    const legacy = legacyResolveWeights(config.weights, platformOnlyRole, withoutPlatform);
    const current = resolveWeights(config.weights, platformOnlyRole, withoutPlatform);
    const legacyTotal = Object.values(legacy).reduce((a, b) => a + b, 0);
    const currentTotal = Object.values(current).reduce((a, b) => a + b, 0);
    console.table([
      { method: "legacy", total: legacyTotal, skills: legacy.skills },
      { method: "current", total: currentTotal, skills: current.skills },
    ]);

    expect(legacyTotal).toBe(0);
    expect(currentTotal).toBeCloseTo(1);
    expect(current.skills).toBeGreaterThan(0);
  });

  it("profile fit stays in range and deterministic across a seeded random sample", () => {
    const random = lcg(42);
    const pick = <T,>(items: T[]): T => items[Math.floor(random() * items.length)]!;
    for (let i = 0; i < 100; i++) {
      const parsed = makeResume({
        skills: Array.from({ length: Math.floor(random() * 8) }, () => ({
          name: pick(["React", "reactjs", "SQL", "Java", "JavaScript", "Figma"]),
          category: "other" as const,
        })),
        experience: Array.from({ length: Math.floor(random() * 4) }, () => ({
          title: pick(["Java Developer", "JavaScript Developer", "Intern", "Sales"]),
          months: Math.floor(random() * 48),
          bullets: [],
        })),
        projects: Array.from({ length: Math.floor(random() * 4) }, (_, index) => ({
          name: `P${index}`,
          tech: [pick(["React", "SQL", "Java"])],
          bullets: [],
          has_metrics: random() > 0.5,
        })),
        college: random() > 0.5 ? "IIT Bombay" : undefined,
      });
      const text = Array.from({ length: Math.floor(random() * 50) }, () =>
        pick(["react", "sql", "api", "java", "dashboard", " "])
      ).join(" ");
      const role = pick(roles);

      const first = scoreProfile({ parsed, resumeText: text, role });
      const second = scoreProfile({ parsed, resumeText: text, role });
      expect(first).toEqual(second);
      expect(first.profileFit).toBeGreaterThanOrEqual(0);
      expect(first.profileFit).toBeLessThanOrEqual(100);
      for (const value of Object.values(first.components)) {
        if (value !== null) {
          expect(value).toBeGreaterThanOrEqual(0);
          expect(value).toBeLessThanOrEqual(100);
        }
      }
      const weightTotal = Object.values(first.weightsUsed).reduce((a, b) => a + b, 0);
      expect(weightTotal).toBeCloseTo(1);
    }
  });

  it("the documented worked example is unchanged", () => {
    const components: Record<ScoreComponent, number> = {
      skills: 80,
      projects: 65,
      experience: 40,
      platform: 70,
      keywords: 55,
      college: 60,
    };
    expect(weightedProfileFit(components, config.weights)).toBe(66);
  });
});
