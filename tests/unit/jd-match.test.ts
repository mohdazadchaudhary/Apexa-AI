import { describe, expect, it } from "vitest";

import { analyzeJobDescription } from "@/lib/resume/jd-match";
import { EMPTY_RESUME_DRAFT, type ResumeDraft } from "@/lib/resume/schema";

const draft = (overrides: Partial<ResumeDraft> = {}): ResumeDraft => ({
  ...EMPTY_RESUME_DRAFT,
  ...overrides,
  contact: { ...EMPTY_RESUME_DRAFT.contact, ...overrides.contact },
  skills: { ...EMPTY_RESUME_DRAFT.skills, ...overrides.skills },
});

const completeResume = draft({
  summary: "Frontend engineer focused on accessible interfaces.",
  experience: [
    {
      id: "e1",
      company: "Acme",
      title: "Frontend Developer",
      location: "",
      startDate: "",
      endDate: "",
      current: true,
      bullets: ["Cut page load time by 40% for 2M users."],
    },
  ],
  projects: [
    {
      id: "p1",
      name: "Dashboard",
      description: "Analytics dashboard",
      technologies: ["React", "TypeScript"],
      url: "",
      bullets: [],
    },
  ],
  education: [{ id: "ed1", institution: "Viva Institute", degree: "B.Tech", field: "CE", startDate: "", endDate: "", grade: "" }],
  skills: { languages: "TypeScript", frameworks: "React", tools: "", other: "" },
});

describe("analyzeJobDescription", () => {
  it("returns a null score when the job description has no recognized terms", () => {
    const result = analyzeJobDescription(completeResume, "");
    expect(result.score).toBeNull();
    expect(result.matchedKeywords).toEqual([]);
    expect(result.checks).toHaveLength(6);
  });

  it("does not crash on a malformed job description", () => {
    const result = analyzeJobDescription(completeResume, "!!! @@@ ### 12345 ???");
    expect(result.score).toBeNull();
  });

  it("matches synonyms in both directions", () => {
    const result = analyzeJobDescription(
      draft({ skills: { ...EMPTY_RESUME_DRAFT.skills, frameworks: "React" } }),
      "We use reactjs for our frontend."
    );
    expect(result.matchedKeywords).toContain("React");
    expect(result.score).toBe(100);
  });

  it("counts a repeated keyword once", () => {
    const once = analyzeJobDescription(completeResume, "React developer");
    const repeated = analyzeJobDescription(completeResume, "React React React developer");
    expect(repeated.matchedKeywords).toEqual(once.matchedKeywords);
    expect(repeated.score).toBe(once.score);
  });

  it("flags missing standard sections independently of the keyword score", () => {
    const bare = draft({ skills: { ...EMPTY_RESUME_DRAFT.skills, frameworks: "React" } });
    const result = analyzeJobDescription(bare, "React developer");
    // The keyword score still works, but the formatting checks report the gaps.
    expect(result.score).toBe(100);
    const summary = result.checks.find((check) => check.id === "section-summary")!;
    expect(summary.status).toBe("review");
    const experience = result.checks.find((check) => check.id === "section-experience")!;
    expect(experience.status).toBe("review");
  });

  it("detects measurable impact in bullets", () => {
    expect(
      analyzeJobDescription(completeResume, "React").checks.find((check) => check.id === "metrics")!
        .status
    ).toBe("pass");
    expect(
      analyzeJobDescription(draft(), "React").checks.find((check) => check.id === "metrics")!
        .status
    ).toBe("review");
  });

  it("ignores resume content that does not appear in the job description", () => {
    const result = analyzeJobDescription(
      draft({ skills: { ...EMPTY_RESUME_DRAFT.skills, other: "Kubernetes" } }),
      "React developer"
    );
    // Kubernetes is not part of the recognized vocabulary, so it never inflates the denominator.
    expect(result.matchedKeywords).not.toContain("Kubernetes");
  });

  it("is stable across resume lengths and repeated calls", () => {
    const long = draft({
      experience: Array.from({ length: 30 }, (_, i) => ({
        id: `e${i}`,
        company: "Acme",
        title: "Developer",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        bullets: ["Built React components."],
      })),
    });
    const short = analyzeJobDescription(completeResume, "React");
    const longResult = analyzeJobDescription(long, "React");
    expect(analyzeJobDescription(completeResume, "React")).toEqual(short);
    expect(longResult.score).toBe(short.score);
  });
});
