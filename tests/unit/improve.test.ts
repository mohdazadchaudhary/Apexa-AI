import { describe, expect, it, vi } from "vitest";

import { ImproveError, improveResume } from "@/lib/improve";
import type { LlmProvider } from "@/lib/llm";

const VALID_OUTPUT = {
  overallAssessment: "Solid engineering foundation, but bullets lack action verbs.",
  audit: [
    {
      area: "summary",
      label: "Professional Summary",
      status: "needs_improvement",
      finding: "Summary is missing.",
    },
  ],
  actionableSuggestions: [
    {
      category: "bullet_points",
      title: "Lead with strong action verbs",
      detail: "Replace 'Worked on API' with 'Designed and built REST APIs'.",
    },
  ],
  missingRelevantSkills: ["Docker"],
  clarifyingQuestions: ["What was the latency improvement or user count for the API?"],
  sectionComparisons: [
    {
      section: "Work Experience",
      original: "Worked on Node.js API.",
      improved: "Built RESTful Node.js APIs serving [add metric] requests.",
      rationale: "Uses stronger action verb and prompts for real scale without inventing numbers.",
    },
  ],
  improvedResume: {
    headline: "Backend Developer · Node.js & TypeScript",
    summary: "Backend developer experienced in building Node.js and TypeScript services.",
    skills: "Node.js, TypeScript, PostgreSQL",
    experience: "Built RESTful Node.js APIs serving [add metric] requests.",
    projects: "Task Manager API with PostgreSQL.",
    education: "B.Tech in Computer Science",
    achievements: "",
  },
};

describe("improveResume", () => {
  it("redacts personal data before calling the LLM and returns validated output", async () => {
    const completeJson = vi.fn().mockResolvedValue(JSON.stringify(VALID_OUTPUT));
    const provider: LlmProvider = { completeJson };

    const result = await improveResume({
      resumeText:
        "Aarav Sharma\naarav@example.com\n+91 98765 43210\nWorked on Node.js API and PostgreSQL.",
      targetRoleId: "backend-developer",
      provider,
    });

    expect(completeJson).toHaveBeenCalledTimes(1);
    const promptSent = completeJson.mock.calls[0]?.[0]?.user as string;
    expect(promptSent).not.toContain("aarav@example.com");
    expect(promptSent).not.toContain("98765 43210");
    expect(promptSent).toContain("[EMAIL]");
    expect(promptSent).toContain("[PHONE]");
    expect(result.audit[0]?.area).toBe("summary");
    expect(result.improvedResume.skills).toContain("Node.js");
  });

  it("retries once when the LLM returns invalid JSON", async () => {
    const completeJson = vi
      .fn()
      .mockResolvedValueOnce("not valid json")
      .mockResolvedValueOnce(JSON.stringify(VALID_OUTPUT));
    const provider: LlmProvider = { completeJson };

    const result = await improveResume({
      resumeText: "Built Node.js APIs and PostgreSQL schemas for 2 years.",
      provider,
    });

    expect(completeJson).toHaveBeenCalledTimes(2);
    expect(result.overallAssessment).toBe(VALID_OUTPUT.overallAssessment);
  });

  it("throws ImproveError when both LLM attempts fail schema validation", async () => {
    const completeJson = vi.fn().mockResolvedValue("{bad");
    const provider: LlmProvider = { completeJson };

    await expect(
      improveResume({
        resumeText: "Built Node.js APIs and PostgreSQL schemas for 2 years.",
        provider,
      })
    ).rejects.toThrow(ImproveError);
    expect(completeJson).toHaveBeenCalledTimes(2);
  });

  it("filters out section comparisons that fabricate ungrounded numbers", async () => {
    const fabricated = {
      ...VALID_OUTPUT,
      sectionComparisons: [
        {
          section: "Work Experience",
          original: "Worked on Node.js API.",
          improved: "Built Node.js APIs that reduced latency by 95% for 500000 users.",
          rationale: "Added fabricated numbers.",
        },
        VALID_OUTPUT.sectionComparisons[0],
      ],
    };

    const provider: LlmProvider = {
      completeJson: vi.fn().mockResolvedValue(JSON.stringify(fabricated)),
    };

    const result = await improveResume({
      resumeText: "Worked on Node.js API.",
      provider,
    });

    expect(result.sectionComparisons).toHaveLength(1);
    expect(result.sectionComparisons[0]?.improved).toContain("[add metric]");
  });
});
