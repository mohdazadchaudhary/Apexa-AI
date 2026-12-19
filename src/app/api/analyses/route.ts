import { getSessionUser } from "@/lib/api/auth";
import { apiError, toApiError } from "@/lib/api/errors";
import { checkRateLimit } from "@/lib/api/rate-limit";
import { getRole } from "@/lib/config";
import { validateResumeFile } from "@/lib/extract";
import { normalisePreferences } from "@/lib/match";
import { createAnalysis, listAnalyses } from "@/lib/supabase/repositories/analyses";
import { removeResume, uploadResume } from "@/lib/supabase/storage";
import type { Json } from "@/lib/supabase/types";

export async function POST(request: Request) {
  try {
    const session = await getSessionUser();
    if (!session) return apiError("UNAUTHENTICATED", "Sign in required.");
    const { supabase, user } = session;

    const form = await request.formData();

    const file = form.get("resume");
    if (!(file instanceof File)) return apiError("INVALID_INPUT", "Attach a resume file.");

    const roleId = String(form.get("roleId") ?? "");
    if (!getRole(roleId)) return apiError("INVALID_INPUT", "Choose a valid role.");

    const buffer = new Uint8Array(await file.arrayBuffer());
    validateResumeFile({ name: file.name, size: buffer.byteLength, buffer });

    const rawPreferences = form.get("preferences");
    const preferences = normalisePreferences(
      rawPreferences ? JSON.parse(String(rawPreferences)) : {}
    );

    // Store optional platform inputs alongside preferences.
    const github = String(form.get("github") ?? "").trim();
    const linkedinText = String(form.get("linkedinText") ?? "").trim();
    if (github) (preferences as Record<string, unknown>).github_username = github;
    if (linkedinText)
      (preferences as Record<string, unknown>).linkedin_text = linkedinText;

    const limit = await checkRateLimit(supabase, user.id);
    if (!limit.allowed) {
      return apiError("RATE_LIMITED", "Too many analyses this hour. Try again later.");
    }

    const id = crypto.randomUUID();
    const resumePath = await uploadResume(supabase, {
      userId: user.id,
      analysisId: id,
      fileName: file.name,
      buffer,
    });

    try {
      await createAnalysis(supabase, {
        id,
        userId: user.id,
        targetRoleId: roleId,
        resumePath,
        preferences: preferences as Json,
      });
    } catch (error) {
      // Do not leave an orphan file behind.
      await removeResume(supabase, resumePath);
      throw error;
    }

    return Response.json({ id, status: "queued" }, { status: 202 });
  } catch (error) {
    return toApiError(error);
  }
}

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) return apiError("UNAUTHENTICATED", "Sign in required.");

    const rows = await listAnalyses(session.supabase, session.user.id);
    return Response.json(
      rows.map((row) => ({
        id: row.id,
        roleId: row.target_role_id,
        roleTitle: getRole(row.target_role_id)?.title ?? row.target_role_id,
        status: row.status,
        profileFit:
          (row.scores as { profileFit?: number } | null)?.profileFit ?? null,
        createdAt: row.created_at,
      }))
    );
  } catch (error) {
    return toApiError(error);
  }
}
