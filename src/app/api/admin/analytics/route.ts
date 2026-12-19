import { apiError, toApiError } from "@/lib/api/errors";
import { getAdminSession } from "@/lib/admin/guard";
import { createAdminClient } from "@/lib/supabase/admin";

/** GET /api/admin/analytics - platform-wide counters for the admin dashboard. */
export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) return apiError("FORBIDDEN", "Admin access required.");

    const admin = createAdminClient();
    const [
      { data: authUsers },
      analyses,
      improvements,
      usage,
      activity,
      templates,
      coverTemplates,
    ] = await Promise.all([
      admin.auth.admin.listUsers({ perPage: 1000 }),
      admin.from("analyses").select("id", { count: "exact", head: true }),
      admin.from("resume_improvement_history").select("id", { count: "exact", head: true }),
      admin.from("ai_usage_stats").select("*").order("created_at", { ascending: false }).limit(100),
      admin.from("application_activity").select("*").order("created_at", { ascending: false }).limit(20),
      admin.from("resume_templates").select("id", { count: "exact", head: true }),
      admin.from("cover_page_templates").select("id", { count: "exact", head: true }),
    ]);

    return Response.json({
      users: authUsers?.users.length ?? 0,
      analyses: analyses.count ?? 0,
      improvements: improvements.count ?? 0,
      resumeTemplates: templates.count ?? 0,
      coverTemplates: coverTemplates.count ?? 0,
      usage: usage.data ?? [],
      activity: activity.data ?? [],
    });
  } catch (error) {
    return toApiError(error);
  }
}
