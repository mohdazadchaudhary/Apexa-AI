import { apiError, toApiError } from "@/lib/api/errors";
import { getAdminSession } from "@/lib/admin/guard";
import { kindFromParam, TemplateUpdateSchema } from "@/lib/admin/templates";
import { createAdminClient } from "@/lib/supabase/admin";
import { deleteTemplate, updateTemplate } from "@/lib/supabase/repositories/platform";
import type { Json } from "@/lib/supabase/types";

/** PUT /api/admin/templates/:kind/:id - update, publish or version a template. */
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ kind: string; id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return apiError("FORBIDDEN", "Admin access required.");

    const { kind: kindParam, id } = await params;
    const kind = kindFromParam(kindParam);
    if (!kind) return apiError("INVALID_INPUT", "kind must be 'resume' or 'cover'.");

    const input = TemplateUpdateSchema.parse(await request.json());
    const template = await updateTemplate(createAdminClient(), kind, id, {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.previewImage !== undefined ? { preview_image: input.previewImage || null } : {}),
      ...(input.templateData !== undefined ? { template_data: input.templateData as Json } : {}),
      ...(input.isPublished !== undefined ? { is_published: input.isPublished } : {}),
    });
    return Response.json(template);
  } catch (error) {
    return toApiError(error);
  }
}

/** DELETE /api/admin/templates/:kind/:id */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ kind: string; id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return apiError("FORBIDDEN", "Admin access required.");

    const { kind: kindParam, id } = await params;
    const kind = kindFromParam(kindParam);
    if (!kind) return apiError("INVALID_INPUT", "kind must be 'resume' or 'cover'.");

    await deleteTemplate(createAdminClient(), kind, id);
    return new Response(null, { status: 204 });
  } catch (error) {
    return toApiError(error);
  }
}
