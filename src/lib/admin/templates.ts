import { z } from "zod";

import type { TemplateKind } from "@/lib/supabase/repositories/platform";

export function kindFromParam(param: string): TemplateKind | null {
  if (param === "resume") return "resume_templates";
  if (param === "cover") return "cover_page_templates";
  return null;
}

export const TemplateInputSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(1000).optional(),
  category: z.string().min(1).max(60).optional(),
  previewImage: z.string().max(2000).optional(),
  templateData: z.record(z.string(), z.unknown()).optional(),
  isPublished: z.boolean().optional(),
});

export const TemplateUpdateSchema = TemplateInputSchema.partial();
