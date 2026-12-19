import { apiError, toApiError } from "@/lib/api/errors";
import { getSessionUser } from "@/lib/api/auth";
import { extractResumeText, validateResumeFile } from "@/lib/extract";
import { extractProfileFromResumeText } from "@/lib/profile/import";

/** POST /api/profile/import - extract profile fields from an uploaded resume (local, no LLM). */
export async function POST(request: Request) {
  try {
    const session = await getSessionUser();
    if (!session) return apiError("UNAUTHENTICATED", "Sign in required.");

    const form = await request.formData();
    const file = form.get("resume");
    if (!(file instanceof File)) return apiError("INVALID_INPUT", "Attach a resume file.");

    const buffer = new Uint8Array(await file.arrayBuffer());
    validateResumeFile({ name: file.name, size: buffer.byteLength, buffer });

    const { text } = await extractResumeText({ name: file.name, size: buffer.byteLength, buffer });
    const fields = extractProfileFromResumeText(text);

    return Response.json({ fields, fileName: file.name });
  } catch (error) {
    return toApiError(error);
  }
}
