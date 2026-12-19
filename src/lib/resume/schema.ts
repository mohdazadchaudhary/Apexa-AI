import { z } from "zod";

const bulletText = z.string().trim().max(4000);

export const ResumeSectionIdSchema = z.enum([
  "summary",
  "experience",
  "projects",
  "education",
  "skills",
  "certifications",
]);

export const ResumeDraftSchema = z.object({
  contact: z.object({
    fullName: z.string().trim().max(160).default(""),
    title: z.string().trim().max(160).default(""),
    email: z.string().trim().max(254).default(""),
    phone: z.string().trim().max(60).default(""),
    location: z.string().trim().max(160).default(""),
    linkedin: z.string().trim().max(500).default(""),
    github: z.string().trim().max(500).default(""),
    portfolio: z.string().trim().max(500).default(""),
  }),
  summary: z.string().trim().max(4000).default(""),
  experience: z
    .array(
      z.object({
        id: z.string().min(1),
        company: z.string().trim().max(200).default(""),
        title: z.string().trim().max(200).default(""),
        location: z.string().trim().max(160).default(""),
        startDate: z.string().trim().max(40).default(""),
        endDate: z.string().trim().max(40).default(""),
        current: z.boolean().default(false),
        bullets: z.array(bulletText).max(40).default([]),
      })
    )
    .max(40)
    .default([]),
  projects: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().trim().max(200).default(""),
        description: z.string().trim().max(2000).default(""),
        technologies: z.array(z.string().trim().max(80)).max(40).default([]),
        url: z.string().trim().max(500).default(""),
        bullets: z.array(bulletText).max(40).default([]),
      })
    )
    .max(40)
    .default([]),
  education: z
    .array(
      z.object({
        id: z.string().min(1),
        institution: z.string().trim().max(200).default(""),
        degree: z.string().trim().max(200).default(""),
        field: z.string().trim().max(200).default(""),
        startDate: z.string().trim().max(40).default(""),
        endDate: z.string().trim().max(40).default(""),
        grade: z.string().trim().max(80).default(""),
      })
    )
    .max(40)
    .default([]),
  skills: z
    .object({
      languages: z.string().trim().max(2000).default(""),
      frameworks: z.string().trim().max(2000).default(""),
      tools: z.string().trim().max(2000).default(""),
      other: z.string().trim().max(2000).default(""),
    })
    .default({ languages: "", frameworks: "", tools: "", other: "" }),
  certifications: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().trim().max(200).default(""),
        issuer: z.string().trim().max(200).default(""),
        date: z.string().trim().max(40).default(""),
        url: z.string().trim().max(500).default(""),
      })
    )
    .max(40)
    .default([]),
  sectionOrder: z
    .array(ResumeSectionIdSchema)
    .default(["summary", "experience", "projects", "education", "skills", "certifications"]),
});

export type ResumeDraft = z.infer<typeof ResumeDraftSchema>;
export type ResumeSectionId = z.infer<typeof ResumeSectionIdSchema>;
export type ExperienceEntry = ResumeDraft["experience"][number];

export const EMPTY_RESUME_DRAFT: ResumeDraft = ResumeDraftSchema.parse({
  contact: {},
  experience: [],
  projects: [],
  education: [],
  certifications: [],
});
