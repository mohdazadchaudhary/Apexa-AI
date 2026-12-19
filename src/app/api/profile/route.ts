import { apiError, toApiError } from "@/lib/api/errors";
import { getSessionUser } from "@/lib/api/auth";
import { getProfile, upsertProfile } from "@/lib/supabase/repositories/platform";

/** GET /api/profile - the signed-in user's profile. */
export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) return apiError("UNAUTHENTICATED", "Sign in required.");
    const profile = await getProfile(session.supabase, session.user.id);
    return Response.json({
      userId: session.user.id,
      email: session.user.email ?? null,
      fullName: profile?.full_name ?? null,
      role: profile?.role ?? "user",
    });
  } catch (error) {
    return toApiError(error);
  }
}

/** PUT /api/profile - body: { fullName } */
export async function PUT(request: Request) {
  try {
    const session = await getSessionUser();
    if (!session) return apiError("UNAUTHENTICATED", "Sign in required.");

    const body = (await request.json()) as { fullName?: string };
    if (typeof body.fullName !== "string" || body.fullName.trim().length === 0) {
      return apiError("INVALID_INPUT", "fullName is required.");
    }

    const profile = await upsertProfile(session.supabase, {
      userId: session.user.id,
      fullName: body.fullName.trim(),
    });
    return Response.json({ fullName: profile.full_name, role: profile.role });
  } catch (error) {
    return toApiError(error);
  }
}
