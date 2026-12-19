import { describe, expect, it } from "vitest";

import { isAdminEmail } from "@/lib/admin/guard";
import { kindFromParam, TemplateInputSchema, TemplateUpdateSchema } from "@/lib/admin/templates";
import { getResumeImproverProviderId } from "@/lib/ai-service";

function withEnv(key: string, value: string | undefined, fn: () => void) {
  const previous = process.env[key];
  if (value === undefined) delete process.env[key];
  else process.env[key] = value;
  try {
    fn();
  } finally {
    if (previous === undefined) delete process.env[key];
    else process.env[key] = previous;
  }
}

describe("isAdminEmail", () => {
  it("matches ADMIN_EMAILS case-insensitively", () => {
    withEnv("ADMIN_EMAILS", "Boss@Example.com, other@x.com", () => {
      expect(isAdminEmail("boss@example.com")).toBe(true);
      expect(isAdminEmail("random@example.com")).toBe(false);
    });
  });

  it("is false for null and when unset", () => {
    withEnv("ADMIN_EMAILS", undefined, () => {
      expect(isAdminEmail(null)).toBe(false);
      expect(isAdminEmail("boss@example.com")).toBe(false);
    });
  });
});

describe("getResumeImproverProviderId", () => {
  it("defaults to the open-source model", () => {
    withEnv("RESUME_IMPROVER_PROVIDER", undefined, () => {
      expect(getResumeImproverProviderId()).toBe("ollama");
    });
  });

  it("allows gemini as an explicit fallback and ignores junk values", () => {
    withEnv("RESUME_IMPROVER_PROVIDER", "GEMINI", () => {
      expect(getResumeImproverProviderId()).toBe("gemini");
    });
    withEnv("RESUME_IMPROVER_PROVIDER", "gpt-9", () => {
      expect(getResumeImproverProviderId()).toBe("ollama");
    });
  });
});

describe("template helpers", () => {
  it("maps URL params to table names", () => {
    expect(kindFromParam("resume")).toBe("resume_templates");
    expect(kindFromParam("cover")).toBe("cover_page_templates");
    expect(kindFromParam("other")).toBeNull();
  });

  it("validates template input and rejects empty names", () => {
    expect(TemplateInputSchema.safeParse({ name: "Modern Pro" }).success).toBe(true);
    expect(TemplateInputSchema.safeParse({ name: "" }).success).toBe(false);
    expect(TemplateUpdateSchema.safeParse({}).success).toBe(true);
    expect(TemplateUpdateSchema.safeParse({ isPublished: true }).success).toBe(true);
  });
});
