import { apiError, toApiError } from "@/lib/api/errors";
import { getSessionUser } from "@/lib/api/auth";
import { JobsError, searchJobs } from "@/lib/jobs/jobo";

/** GET /api/jobs?q=...&page=1&page_size=10 - live job search (Jobo). */
export async function GET(request: Request) {
  try {
    const session = await getSessionUser();
    if (!session) return apiError("UNAUTHENTICATED", "Sign in required.");

    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("q") ?? "").trim();
    if (query.length < 2) {
      return apiError("INVALID_INPUT", "Search with at least 2 characters (?q=...).");
    }

    const result = await searchJobs({
      query,
      page: Number(searchParams.get("page") ?? 1) || 1,
      pageSize: Number(searchParams.get("page_size") ?? 10) || 10,
    });
    return Response.json(result);
  } catch (error) {
    if (error instanceof JobsError) {
      return apiError(
        error.code === "JOBS_NOT_CONFIGURED" ? "INTERNAL" : "LLM_UNAVAILABLE",
        error.message
      );
    }
    return toApiError(error);
  }
}
