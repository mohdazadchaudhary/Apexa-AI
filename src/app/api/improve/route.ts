import { getSessionUser } from "@/lib/api/auth";
import { apiError, toApiError } from "@/lib/api/errors";
import { getRole } from "@/lib/config";
import { extractResumeText, validateResumeFile } from "@/lib/extract";
import { getResumeImproverProviderId } from "@/lib/ai-service";
import { ImproveError, improveResume } from "@/lib/improve";
import { LlmError } from "@/lib/llm";
import { redactPersonalData } from "@/lib/redact";
import { getAnalysis } from "@/lib/supabase/repositories/analyses";
import {
  recordActivity,
  recordAiUsage,
  recordImprovement,
} from "@/lib/supabase/repositories/platform";
import { downloadResume } from "@/lib/supabase/storage";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: Request) {
  try {
    const session = await getSessionUser();
    if (!session) return apiError("UNAUTHENTICATED", "Sign in required.");

    const { searchParams } = new URL(request.url);
    const analysisId = searchParams.get("analysisId");
    if (!analysisId) return apiError("INVALID_INPUT", "analysisId is required.");

    const row = await getAnalysis(session.supabase, analysisId, session.user.id);
    if (!row) return apiError("NOT_FOUND", "Analysis not found.");

    const role = getRole(row.target_role_id);
    return Response.json({
      analysisId: row.id,
      fileName: row.resume_path ? row.resume_path.split("/").pop() ?? "resume.pdf" : null,
      hasResumeFile: Boolean(row.resume_path),
      targetRoleId: row.target_role_id,
      targetRoleTitle: role?.title ?? row.target_role_id,
    });
  } catch (error) {
    return toApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSessionUser();
    if (!session) return apiError("UNAUTHENTICATED", "Sign in required.");

    const form = await request.formData();
    const file = form.get("resume");
    const analysisId = String(form.get("analysisId") ?? "").trim();
    const rawResumeText = String(form.get("resumeText") ?? "").trim();
    let targetRoleId = String(form.get("targetRoleId") ?? "").trim() || undefined;
    const userContext = String(form.get("userContext") ?? "").trim() || undefined;

    let extractedText = "";
    let fileName = "resume.pdf";

    if (file instanceof File && file.size > 0) {
      const buffer = new Uint8Array(await file.arrayBuffer());
      validateResumeFile({ name: file.name, size: buffer.byteLength, buffer });
      const extracted = await extractResumeText({
        name: file.name,
        size: buffer.byteLength,
        buffer,
      });
      extractedText = extracted.text;
      fileName = file.name;
    } else if (rawResumeText.length >= 200) {
      extractedText = rawResumeText;
    } else if (analysisId) {
      const row = await getAnalysis(session.supabase, analysisId, session.user.id);
      if (!row) return apiError("NOT_FOUND", "Analysis not found.");
      if (!row.resume_path) {
        return apiError(
          "INVALID_INPUT",
          "No resume file is stored for this analysis. Please upload a PDF or DOCX."
        );
      }
      if (!targetRoleId) {
        targetRoleId = row.target_role_id;
      }
      const stored = await downloadResume(session.supabase, row.resume_path);
      const extracted = await extractResumeText(stored);
      extractedText = extracted.text;
      fileName = stored.name;
    } else {
      return apiError(
        "INVALID_INPUT",
        "Upload a PDF or DOCX resume, or select an existing analysis."
      );
    }

    const result = await improveResume({
      resumeText: extractedText,
      targetRoleId,
      userContext,
    });

    // Usage + improvement history (best effort: never fails the improvement,
    // and only redacted text is stored - never the raw resume).
    const loggingAnalysisId = UUID.test(analysisId) ? analysisId : null;
    try {
      const model = getResumeImproverProviderId();
      const estimatedTokens = Math.round(
        (extractedText.length + JSON.stringify(result).length) / 4
      );
      await recordAiUsage(session.supabase, {
        user_id: session.user.id,
        analysis_id: loggingAnalysisId,
        feature: "resume_improve",
        model_used: model,
        tokens_used: estimatedTokens,
      });
      await recordImprovement(session.supabase, {
        user_id: session.user.id,
        analysis_id: loggingAnalysisId,
        original_text: redactPersonalData(extractedText).text.slice(0, 20_000),
        improved_text: [result.improvedResume.summary, result.improvedResume.experience]
          .filter(Boolean)
          .join("\n\n")
          .slice(0, 20_000),
        improvement_type: "full_resume",
      });
      await recordActivity(session.supabase, {
        userId: session.user.id,
        action: "resume_improve",
        metadata: { analysisId: loggingAnalysisId, model },
      });
    } catch {
      // Platform tables may not be migrated yet - ignore.
    }

    const role = targetRoleId ? getRole(targetRoleId) : undefined;
    return Response.json({
      fileName,
      analysisId: analysisId || null,
      targetRoleId: targetRoleId ?? null,
      targetRoleTitle: role?.title ?? null,
      originalText: extractedText,
      result,
    });
  } catch (error) {
    if (error instanceof LlmError || error instanceof ImproveError) {
      return Response.json(
        { error: { code: error.code, message: error.message } },
        { status: 503 }
      );
    }
    return toApiError(error);
  }
}
