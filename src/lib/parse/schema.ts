import { z } from "zod";

export const SKILL_CATEGORIES = [
  "frontend",
  "backend",
  "mobile",
  "data",
  "ai",
  "devops",
  "design",
  "tools",
  "other",
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

/** LLMs commonly send null for "unknown" - treat it as absent. */
function optional<T extends z.ZodType>(schema: T) {
  return z.preprocess((value) => (value === null ? undefined : value), schema.optional());
}

export const ParsedResumeSchema = z.object({
  college: optional(z.string()),
  cgpa: z.number().nullable().optional(),
  skills: z
    .array(z.object({ name: z.string().min(1), category: z.enum(SKILL_CATEGORIES) }))
    .default([]),
  experience: z
    .array(
      z.object({
        title: z.string(),
        company: optional(z.string()),
        months: z.number().int().min(0),
        bullets: z.array(z.string()),
      })
    )
    .default([]),
  projects: z
    .array(
      z.object({
        name: z.string(),
        tech: z.array(z.string()),
        bullets: z.array(z.string()),
        has_metrics: z.boolean(),
        link: optional(z.string()),
      })
    )
    .default([]),
  education: z
    .array(z.object({ degree: z.string(), year: optional(z.number().int()) }))
    .default([]),
  certifications: z.array(z.string()).default([]),
  links: z
    .object({
      github: optional(z.string()),
      linkedin: optional(z.string()),
      figma: optional(z.string()),
      other: optional(z.array(z.string())),
    })
    .default({}),
});

export type ParsedResume = z.infer<typeof ParsedResumeSchema>;
