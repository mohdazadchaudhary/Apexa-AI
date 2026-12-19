import { describe, expect, it } from "vitest";

import type { Role } from "@/lib/config/schemas";
import {
  monthIndex,
  monthsBetween,
  resumeToParsed,
  resumeToText,
  scoreResumeDraft,
  weakestBullets,
} from "@/lib/resume/analyse";
import { EMPTY_RESUME_DRAFT, ResumeDraftSchema, type ResumeDraft } from "@/lib/resume/schema";

const role: Role = {
  id: "test-role",
  title: "Test Role",
  must_skills: ["React", "SQL", "API"],
  good_skills: ["TypeScript"],
  keywords: ["API", "dashboard"],
  languages: ["TypeScript"],
  salary_lpa: [4, 10],
  work_mode: ["remote"],
  typical_hours: "flexible",
  workload: "balanced",
};

const draft: ResumeDraft = ResumeDraftSchema.parse({
  contact: { fullName: "Test User", email: "t@example.com" },
  summary: "Developer.",
  experience: [
    {
      id: "e1",
      title: "Backend Intern",
      company: "Acme",
      startDate: "Jan 2023",
      endDate: "",
      current: true,
      bullets: ["Built API endpoints"],
    },
  ],
  projects: [
    {
      id: "p1",
      name: "Dashboard",
      technologies: ["React", "SQL"],
      bullets: ["Cut load time 40%"],
      url: "https://example.com",
    },
  ],
  skills: { languages: "TypeScript, SQL", frameworks: "React", tools: "", other: "" },
});

const now = new Date("2026-12-19T00:00:00Z");

describe("monthIndex", () => {
  it("parses named, numeric and year-only dates", () => {
    expect(monthIndex("Jan 2023")).toBe(2023 * 12 + 0);
    expect(monthIndex("December 2020")).toBe(2020 * 12 + 11);
    expect(monthIndex("01/2023")).toBe(2023 * 12);
    expect(monthIndex("2023-06")).toBe(2023 * 12 + 5);
    expect(monthIndex("2023")).toBe(2023 * 12);
    expect(monthIndex("")).toBeNull();
    expect(monthIndex("present")).toBeNull();
  });
});

describe("monthsBetween", () => {
  it("measures a finished range", () => {
    expect(monthsBetween("Jan 2023", "Mar 2023", false, now)).toBe(2);
  });

  it("measures a current role against the given now", () => {
    expect(monthsBetween("Jan 2026", "", true, now)).toBe(11);
  });

  it("returns 0 for missing or inverted dates", () => {
    expect(monthsBetween("", "", false, now)).toBe(0);
    expect(monthsBetween("Mar 2023", "Jan 2023", false, now)).toBe(0);
  });
});

describe("resumeToParsed / resumeToText", () => {
  it("maps skills, projects and experience onto the scoring shapes", () => {
    const parsed = resumeToParsed(draft, now);
    expect(parsed.skills.map((skill) => skill.name)).toEqual(["TypeScript", "SQL", "React"]);
    expect(parsed.experience[0]!.months).toBeGreaterThan(40);
    expect(parsed.projects[0]!.has_metrics).toBe(true);
    expect(parsed.projects[0]!.link).toBe("https://example.com");
    expect(resumeToText(draft)).toContain("Built API endpoints");
  });

  it("does not crash on an empty draft", () => {
    expect(() => resumeToParsed(EMPTY_RESUME_DRAFT, now)).not.toThrow();
    expect(resumeToText(EMPTY_RESUME_DRAFT)).toBe("");
  });
});

describe("scoreResumeDraft", () => {
  it("is deterministic for the same draft, role and date", () => {
    const first = scoreResumeDraft(draft, role, now);
    const second = scoreResumeDraft(draft, role, now);
    expect(first).toEqual(second);
    expect(first.profileFit).toBeGreaterThan(0);
    expect(first.profileFit).toBeLessThanOrEqual(100);
  });
});

describe("weakestBullets", () => {
  it("prefers bullets with no role keyword and no metric", () => {
    const resume: ResumeDraft = {
      ...draft,
      experience: [
        {
          ...draft.experience[0]!,
          bullets: ["Built API endpoints for 3 teams", "Did general work"],
        },
      ],
    };
    expect(weakestBullets(resume, role, 1)).toEqual([{ experienceIndex: 0, bulletIndex: 1 }]);
  });

  it("returns nothing when there are no bullets", () => {
    expect(weakestBullets(EMPTY_RESUME_DRAFT, role)).toEqual([]);
  });
});
