import { apiError, toApiError } from "@/lib/api/errors";
import { getAdminSession } from "@/lib/admin/guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { listProfiles, setProfileRole } from "@/lib/supabase/repositories/platform";

/** GET /api/admin/users - all users with email and role. */
export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) return apiError("FORBIDDEN", "Admin access required.");

    const admin = createAdminClient();
    const [{ data: authUsers, error }, profiles] = await Promise.all([
      admin.auth.admin.listUsers({ perPage: 200 }),
      listProfiles(admin),
    ]);
    if (error) return apiError("INTERNAL", error.message);

    const roleByUser = new Map(profiles.map((profile) => [profile.user_id, profile.role]));
    return Response.json(
      authUsers.users.map((user) => ({
        id: user.id,
        email: user.email ?? "",
        role: roleByUser.get(user.id) ?? "user",
        createdAt: user.created_at,
        lastSignInAt: user.last_sign_in_at ?? null,
        emailConfirmed: Boolean(user.email_confirmed_at),
      }))
    );
  } catch (error) {
    return toApiError(error);
  }
}

/** PATCH /api/admin/users - change a user's role. Body: { userId, role } */
export async function PATCH(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) return apiError("FORBIDDEN", "Admin access required.");

    const body = (await request.json()) as { userId?: string; role?: string };
    if (!body.userId || (body.role !== "user" && body.role !== "admin")) {
      return apiError("INVALID_INPUT", "userId and role ('user' | 'admin') are required.");
    }
    if (body.userId === session.user.id) {
      return apiError("INVALID_INPUT", "You cannot change your own role.");
    }

    await setProfileRole(createAdminClient(), body.userId, body.role);
    return Response.json({ ok: true });
  } catch (error) {
    return toApiError(error);
  }
}

/** DELETE /api/admin/users?userId=... - remove a user and all their data. */
export async function DELETE(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) return apiError("FORBIDDEN", "Admin access required.");

    const userId = new URL(request.url).searchParams.get("userId");
    if (!userId) return apiError("INVALID_INPUT", "userId is required.");
    if (userId === session.user.id) {
      return apiError("INVALID_INPUT", "You cannot delete your own account here.");
    }

    const { error } = await createAdminClient().auth.admin.deleteUser(userId);
    if (error) return apiError("INTERNAL", error.message);
    return new Response(null, { status: 204 });
  } catch (error) {
    return toApiError(error);
  }
}
