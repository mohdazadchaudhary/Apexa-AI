import { apiError, toApiError } from "@/lib/api/errors";
import { getAdminSession } from "@/lib/admin/guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { listSettings, setSetting } from "@/lib/supabase/repositories/platform";
import type { Json } from "@/lib/supabase/types";

/** GET /api/admin/settings */
export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) return apiError("FORBIDDEN", "Admin access required.");
    return Response.json(await listSettings(createAdminClient()));
  } catch (error) {
    return toApiError(error);
  }
}

/** PUT /api/admin/settings - body: { key, value } */
export async function PUT(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) return apiError("FORBIDDEN", "Admin access required.");

    const body = (await request.json()) as { key?: string; value?: unknown };
    if (!body.key) return apiError("INVALID_INPUT", "key is required.");

    await setSetting(createAdminClient(), body.key, (body.value ?? null) as Json);
    return Response.json({ ok: true });
  } catch (error) {
    return toApiError(error);
  }
}
