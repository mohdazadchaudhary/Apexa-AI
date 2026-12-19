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

export const ParsedResumeSchema = z.object({
  college: z.string().optional(),
  cgpa: z.number().nullable().optional(),
  skills: z
    .array(z.object({ name: z.string().min(1), category: z.enum(SKILL_CATEGORIES) }))
    .default([]),
  experience: z
    .array(
      z.object({
        title: z.string(),
        company: z.string().optional(),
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
        link: z.string().optional(),
      })
    )
    .default([]),
  education: z
    .array(z.object({ degree: z.string(), year: z.number().int().optional() }))
    .default([]),
  certifications: z.array(z.string()).default([]),
  links: z
    .object({
      github: z.string().optional(),
      linkedin: z.string().optional(),
      figma: z.string().optional(),
      other: z.array(z.string()).optional(),
    })
    .default({}),
});

export type ParsedResume = z.infer<typeof ParsedResumeSchema>;
