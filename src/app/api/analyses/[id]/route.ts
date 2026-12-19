import { getSessionUser } from "@/lib/api/auth";
import { apiError, toApiError } from "@/lib/api/errors";
import { progressFor } from "@/lib/api/progress";
import { buildReport } from "@/lib/report";
import { deleteAnalysis, getAnalysis } from "@/lib/supabase/repositories/analyses";
import { removeResume } from "@/lib/supabase/storage";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) return apiError("UNAUTHENTICATED", "Sign in required.");

    const { id } = await params;
    const row = await getAnalysis(session.supabase, id, session.user.id);
    if (!row) return apiError("NOT_FOUND", "Analysis not found.");

    return Response.json({
      id: row.id,
      status: row.status,
      progress: progressFor(row.status),
      report: buildReport(row),
      error: row.error_message ? { message: row.error_message } : null,
    });
  } catch (error) {
    return toApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) return apiError("UNAUTHENTICATED", "Sign in required.");

    const { id } = await params;
    const row = await getAnalysis(session.supabase, id, session.user.id);
    if (!row) return apiError("NOT_FOUND", "Analysis not found.");

    if (row.resume_path) await removeResume(session.supabase, row.resume_path);
    await deleteAnalysis(session.supabase, id, session.user.id);

    return new Response(null, { status: 204 });
  } catch (error) {
    return toApiError(error);
  }
}
