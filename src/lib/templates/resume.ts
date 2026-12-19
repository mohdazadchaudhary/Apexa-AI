import { z } from "zod";

import resumeTemplateConfig from "@/config/resume-templates.json";

const ResumeTemplateLayoutSchema = z.enum([
  "modern",
  "minimal",
  "creative",
  "tech",
  "executive",
  "fresher",
]);
const ResumeTemplateIconSchema = z.enum(["file", "layers", "sparkles", "code"]);
const ResumeTemplateAccentSchema = z.enum(["primary", "stone"]);
const ResumeTemplateAccentColorSchema = z.string().regex(/^#[\da-f]{6}$/i);
const ResumeTemplateDataSchema = z.object({
  accentColor: ResumeTemplateAccentColorSchema.optional(),
});

const BuiltinResumeTemplatesSchema = z.array(
  z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    description: z.string(),
    category: z.string(),
    layout: ResumeTemplateLayoutSchema,
    accent: ResumeTemplateAccentSchema,
    icon: ResumeTemplateIconSchema,
    source: z.literal("builtin"),
    data: ResumeTemplateDataSchema.optional(),
  })
);

export type ResumeTemplateLayout = z.infer<typeof ResumeTemplateLayoutSchema>;
type ResumeTemplateData = z.infer<typeof ResumeTemplateDataSchema>;

export interface ResumeTemplateDefinition {
  id: string;
  name: string;
  description: string;
  category: string;
  layout: ResumeTemplateLayout;
  accent: "primary" | "stone";
  icon: "file" | "layers" | "sparkles" | "code";
  source: "builtin" | "library";
  version?: number;
  data?: ResumeTemplateData;
}

export const BUILTIN_RESUME_TEMPLATES: readonly ResumeTemplateDefinition[] =
  BuiltinResumeTemplatesSchema.parse(resumeTemplateConfig);

export const ApiResumeTemplatesSchema = z.array(
  z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    description: z.string().nullable().optional(),
    category: z.string().nullable().optional(),
    previewImage: z.string().nullable().optional(),
    version: z.number().int().optional(),
    data: z.unknown().nullable().optional(),
  })
);

export type ApiResumeTemplate = z.infer<typeof ApiResumeTemplatesSchema>[number];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseTemplateData(value: unknown): ResumeTemplateData | undefined {
  if (!isRecord(value)) return undefined;
  const parsed = ResumeTemplateDataSchema.safeParse({
    accentColor: value.accentColor,
  });
  return parsed.success ? parsed.data : undefined;
}

function parseLayout(value: unknown): ResumeTemplateLayout {
  const parsed = ResumeTemplateLayoutSchema.safeParse(value);
  return parsed.success ? parsed.data : "modern";
}

function parseAccent(value: unknown): "primary" | "stone" {
  const parsed = ResumeTemplateAccentSchema.safeParse(value);
  return parsed.success ? parsed.data : "primary";
}

function parseIcon(value: unknown): "file" | "layers" | "sparkles" | "code" {
  const parsed = ResumeTemplateIconSchema.safeParse(value);
  return parsed.success ? parsed.data : "file";
}

export function libraryTemplateToDefinition(template: ApiResumeTemplate): ResumeTemplateDefinition {
  const sourceData = isRecord(template.data) ? template.data : {};
  const data = parseTemplateData(sourceData);

  return {
    id: template.id,
    name: template.name,
    description: template.description ?? "",
    category: template.category ?? "Professional",
    layout: parseLayout(sourceData.layout),
    accent: parseAccent(sourceData.accent),
    icon: parseIcon(sourceData.icon),
    source: "library",
    version: template.version,
    ...(data ? { data } : {}),
  };
}

export function mergeResumeTemplates(
  published: readonly ApiResumeTemplate[] = []
): ResumeTemplateDefinition[] {
  const library = published.map(libraryTemplateToDefinition);
  const knownIds = new Set(BUILTIN_RESUME_TEMPLATES.map((template) => template.id));
  return [...BUILTIN_RESUME_TEMPLATES, ...library.filter((template) => !knownIds.has(template.id))];
}

export function resolveResumeTemplate(
  templates: readonly ResumeTemplateDefinition[],
  id: string | null,
  fallbackId = "modern"
): ResumeTemplateDefinition {
  return (
    templates.find((template) => template.id === id) ??
    templates.find((template) => template.id === fallbackId) ??
    templates[0] ??
    BUILTIN_RESUME_TEMPLATES[0]
  );
}
