import { apiError, toApiError } from "@/lib/api/errors";
import { getSessionUser } from "@/lib/api/auth";
import { listTemplates, type TemplateKind } from "@/lib/supabase/repositories/platform";

/** GET /api/templates?kind=resume|cover - published templates for the user app. */
export async function GET(request: Request) {
  try {
    const session = await getSessionUser();
    if (!session) return apiError("UNAUTHENTICATED", "Sign in required.");

    const kindParam = new URL(request.url).searchParams.get("kind") ?? "resume";
    const kind: TemplateKind =
      kindParam === "cover" ? "cover_page_templates" : "resume_templates";

    const templates = await listTemplates(session.supabase, kind, { publishedOnly: true });
    return Response.json(
      templates.map((template) => ({
        id: template.id,
        name: template.name,
        description: template.description,
        category: template.category,
        previewImage: template.preview_image,
        version: template.version,
        data: template.template_data,
      }))
    );
  } catch (error) {
    return toApiError(error);
  }
}
