import { apiError, toApiError } from "@/lib/api/errors";
import { getAdminSession } from "@/lib/admin/guard";
import { kindFromParam, TemplateInputSchema } from "@/lib/admin/templates";
import { createAdminClient } from "@/lib/supabase/admin";
import { createTemplate, listTemplates } from "@/lib/supabase/repositories/platform";
import type { Json } from "@/lib/supabase/types";

/** GET /api/admin/templates/:kind - every template, published or not. */
export async function GET(_request: Request, { params }: { params: Promise<{ kind: string }> }) {
  try {
    const session = await getAdminSession();
    if (!session) return apiError("FORBIDDEN", "Admin access required.");

    const { kind: kindParam } = await params;
    const kind = kindFromParam(kindParam);
    if (!kind) return apiError("INVALID_INPUT", "kind must be 'resume' or 'cover'.");

    return Response.json(await listTemplates(createAdminClient(), kind));
  } catch (error) {
    return toApiError(error);
  }
}

/** POST /api/admin/templates/:kind - create a template. */
export async function POST(request: Request, { params }: { params: Promise<{ kind: string }> }) {
  try {
    const session = await getAdminSession();
    if (!session) return apiError("FORBIDDEN", "Admin access required.");

    const { kind: kindParam } = await params;
    const kind = kindFromParam(kindParam);
    if (!kind) return apiError("INVALID_INPUT", "kind must be 'resume' or 'cover'.");

    const input = TemplateInputSchema.parse(await request.json());
    const template = await createTemplate(createAdminClient(), kind, {
      name: input.name,
      description: input.description ?? "",
      category: input.category ?? "professional",
      preview_image: input.previewImage || null,
      template_data: (input.templateData ?? {}) as Json,
      is_published: input.isPublished ?? false,
      created_by: session.user.id,
    });
    return Response.json(template, { status: 201 });
  } catch (error) {
    return toApiError(error);
  }
}
