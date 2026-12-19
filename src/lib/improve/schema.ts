import { z } from "zod";

export const AuditStatusSchema = z.enum(["strong", "needs_improvement", "missing"]);

export const AuditItemSchema = z.object({
  area: z.enum([
    "summary",
    "experience",
    "skills",
    "education",
    "projects",
    "achievements",
    "grammar_and_spelling",
    "formatting_and_readability",
    "ats_compatibility",
    "keyword_relevance",
  ]),
  label: z.string().min(1),
  status: AuditStatusSchema,
  finding: z.string().min(1),
});

export const SuggestionCategorySchema = z.enum([
  "bullet_points",
  "summary",
  "action_verbs",
  "repetition",
  "organization",
  "ats_issues",
  "missing_skills",
]);

export const ActionableSuggestionSchema = z.object({
  category: SuggestionCategorySchema,
  title: z.string().min(1),
  detail: z.string().min(1),
});

export const SectionComparisonSchema = z.object({
  section: z.string().min(1),
  original: z.string(),
  improved: z.string().min(1),
  rationale: z.string().min(1),
});

export const ImprovedResumeSectionsSchema = z.object({
  headline: z.string().default(""),
  summary: z.string().default(""),
  skills: z.string().default(""),
  experience: z.string().default(""),
  projects: z.string().default(""),
  education: z.string().default(""),
  achievements: z.string().default(""),
});

export const ResumeImproveOutputSchema = z.object({
  overallAssessment: z.string().min(1),
  audit: z.array(AuditItemSchema).min(1),
  actionableSuggestions: z.array(ActionableSuggestionSchema),
  missingRelevantSkills: z.array(z.string()),
  clarifyingQuestions: z.array(z.string()),
  sectionComparisons: z.array(SectionComparisonSchema),
  improvedResume: ImprovedResumeSectionsSchema,
});

export type AuditItem = z.infer<typeof AuditItemSchema>;
export type ActionableSuggestion = z.infer<typeof ActionableSuggestionSchema>;
export type SectionComparison = z.infer<typeof SectionComparisonSchema>;
export type ImprovedResumeSections = z.infer<typeof ImprovedResumeSectionsSchema>;
export type ResumeImproveOutput = z.infer<typeof ResumeImproveOutputSchema>;
