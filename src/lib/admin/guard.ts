import type { Session } from "@/lib/api/auth";
import { getSessionUser } from "@/lib/api/auth";
import { getProfile } from "@/lib/supabase/repositories/platform";

/** Comma-separated admin emails - a bootstrap before any profile row has the admin role. */
export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(email.toLowerCase());
}

/** Signed-in admin, or null. Admin = role 'admin' in profiles OR an ADMIN_EMAILS match. */
export async function getAdminSession(): Promise<Session | null> {
  const session = await getSessionUser();
  if (!session) return null;
  if (isAdminEmail(session.user.email)) return session;

  try {
    const profile = await getProfile(session.supabase, session.user.id);
    return profile?.role === "admin" ? session : null;
  } catch {
    // Profiles table not migrated yet - only env-based admins can pass.
    return null;
  }
}
