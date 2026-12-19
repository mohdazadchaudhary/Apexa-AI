import { getSessionUser } from "@/lib/api/auth";
import { apiError, toApiError } from "@/lib/api/errors";
import { getLlmProvider } from "@/lib/llm";
import { runNextStep } from "@/lib/pipeline";

/** One pipeline step per invocation keeps requests under the serverless limit. */
export const maxDuration = 60;

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) return apiError("UNAUTHENTICATED", "Sign in required.");

    const { id } = await params;
    const provider = getLlmProvider();
    const outcome = await runNextStep(session.supabase, id, session.user.id, { provider });
    return Response.json(outcome);
  } catch (error) {
    return toApiError(error);
  }
}
