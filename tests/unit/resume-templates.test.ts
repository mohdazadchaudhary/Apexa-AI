import { describe, expect, it } from "vitest";

import {
  ApiResumeTemplatesSchema,
  BUILTIN_RESUME_TEMPLATES,
  libraryTemplateToDefinition,
  mergeResumeTemplates,
  resolveResumeTemplate,
} from "@/lib/templates/resume";

describe("resume templates", () => {
  it("loads the distinct built-in layouts from the catalog data", () => {
    const templates = mergeResumeTemplates();
    expect(templates).toEqual(BUILTIN_RESUME_TEMPLATES);
    expect(templates).toHaveLength(6);
    expect(new Set(templates.map((template) => template.layout)).size).toBe(6);
    expect(
      templates.every((template) => /^#[\da-f]{6}$/i.test(template.data?.accentColor ?? ""))
    ).toBe(true);
  });

  it("adds published library templates dynamically", () => {
    const templates = mergeResumeTemplates([
      {
        id: "library-1",
        name: "Editorial",
        description: "Library description",
        category: "Editorial",
        data: {
          layout: "creative",
          accent: "stone",
          icon: "sparkles",
          accentColor: "#0F766E",
        },
      },
    ]);

    expect(templates.at(-1)).toMatchObject({
      id: "library-1",
      layout: "creative",
      accent: "stone",
      source: "library",
      data: { accentColor: "#0F766E" },
    });
  });

  it("validates API data and ignores arbitrary style declarations", () => {
    expect(
      ApiResumeTemplatesSchema.safeParse([
        { id: "valid", name: "Valid", data: { layout: "modern", styles: { color: "red" } } },
      ]).success
    ).toBe(true);

    const template = libraryTemplateToDefinition({
      id: "library-2",
      name: "External",
      data: {
        layout: "unknown",
        accentColor: "red",
        styles: { color: "red", position: "fixed" },
      },
    });

    expect(template).toMatchObject({ layout: "modern", source: "library" });
    expect(template.data).toBeUndefined();
  });

  it("does not duplicate a library template with a built-in id", () => {
    const templates = mergeResumeTemplates([{ id: "modern", name: "Different name", data: {} }]);
    expect(templates.filter((template) => template.id === "modern")).toHaveLength(1);
  });

  it("falls back to modern for unknown template ids", () => {
    const templates = mergeResumeTemplates();
    expect(resolveResumeTemplate(templates, "missing").id).toBe("modern");
  });
});
