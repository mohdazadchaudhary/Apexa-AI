import { z } from "zod";

import { apiError, toApiError } from "@/lib/api/errors";
import { getSessionUser } from "@/lib/api/auth";
import { refineExperienceBullet } from "@/lib/resume/refine";
import { ResumeDraftSchema } from "@/lib/resume/schema";

const RequestSchema = z.object({
  resume: ResumeDraftSchema,
  experienceIndex: z.number().int().nonnegative(),
  bulletIndex: z.number().int().nonnegative(),
  jobDescription: z.string().max(12_000).default(""),
});

export async function POST(request: Request) {
  try {
    const session = await getSessionUser();
    if (!session) return apiError("UNAUTHENTICATED", "Sign in required.");
    const body = RequestSchema.parse(await request.json());
    const result = await refineExperienceBullet(body);
    return Response.json(result);
  } catch (error) {
    return toApiError(error);
  }
}
