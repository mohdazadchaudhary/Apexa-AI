import { progressFor, type Progress } from "@/lib/api/progress";
import type { ApiErrorCode } from "@/lib/api/errors";
import { getCachedJson, setCachedJson } from "@/lib/cache/db-cache";
import { hashResumeText } from "@/lib/cache/hash";
import { config, getRole } from "@/lib/config";
import { extractResumeText, ExtractError, MIN_EXTRACTED_CHARS } from "@/lib/extract";
import { ocrResumeText } from "@/lib/extract/ocr";
import type { LlmProvider } from "@/lib/llm";
import { enrichPlatform } from "@/lib/platform";
import { normalisePreferences, matchRoles } from "@/lib/match";
import { parseResume, type ParsedResume } from "@/lib/parse";
import type { PlatformData } from "@/lib/platform/types";
import { redactPersonalData } from "@/lib/redact";
import { scoreProfile, type Scores } from "@/lib/score";
import {
  getAnalysis,
  saveResult,
  setResumeHash,
  updateStatus,
  type AnalysesClient,
  type AnalysisStatus,
} from "@/lib/supabase/repositories/analyses";
import { downloadResume } from "@/lib/supabase/storage";
import type { AnalysisRow, Json } from "@/lib/supabase/types";
import { generateSuggestions } from "@/lib/suggest";

export class PipelineError extends Error {
  readonly code: ApiErrorCode;

  constructor(code: ApiErrorCode, message: string) {
    super(message);
    this.name = "PipelineError";
    this.code = code;
  }
}

export type PipelineStep = "parse" | "enrich" | "score" | "match" | "suggest";

export interface PipelineDeps {
  provider: LlmProvider;
}

export interface StepOutcome {
  analysisId: string;
  status: string;
  step: PipelineStep | "done";
  progress: Progress;
}

const STEP_STATUS: Record<PipelineStep, AnalysisStatus> = {
  parse: "parsing",
  enrich: "enriching",
  score: "scoring",
  match: "scoring",
  suggest: "suggesting",
};

/** Which step runs next, judged from what is already stored on the row. */
export function nextStep(row: AnalysisRow): PipelineStep | "done" {
  if (!row.parsed_resume) return "parse";

  const preferences = normalisePreferences(row.preferences ?? {});
  const hasPlatformInput = Boolean(
    (preferences as Record<string, unknown>).github_username ||
      (preferences as Record<string, unknown>).linkedin_text
  );
  if (hasPlatformInput && row.platform_data === null) return "enrich";

  if (!row.scores) return "score";
  if (!row.top_roles) return "match";
  if (!row.suggestions) return "suggest";
  return "done";
}

/** Extraction is a pure function of the stored file; keep it across pipeline steps. */
const EXTRACT_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Download the stored resume and turn it into text, OCR-ing scans through the
 * LLM. The result is cached durably per analysis: without this, every pipeline
 * step re-downloads and re-parses (or re-OCRs) the same file.
 */
async function readResumeText(
  client: AnalysesClient,
  row: AnalysisRow,
  provider: LlmProvider,
  userId: string
): Promise<string> {
  const cacheKey = `extract:v1:${row.id}`;
  const cached = await getCachedJson(client, userId, cacheKey);
  if (typeof cached === "string" && cached.length > 0) return cached;

  if (!row.resume_path) throw new PipelineError("INVALID_INPUT", "No resume stored for this analysis.");
  const file = await downloadResume(client, row.resume_path);

  let text: string;
  try {
    text = (await extractResumeText(file)).text;
  } catch (error) {
    if (error instanceof ExtractError && error.code === "SCANNED_FILE") {
      const ocr = await ocrResumeText(file, provider);
      if (ocr.length < MIN_EXTRACTED_CHARS) {
        throw new PipelineError(
          "SCANNED_FILE",
          "This file looks scanned and we could not read it. Upload a text-based PDF or DOCX."
        );
      }
      text = ocr;
    } else {
      throw error;
    }
  }

  await setCachedJson(client, userId, cacheKey, text, EXTRACT_CACHE_TTL_MS);
  return text;
}

function platformOf(row: AnalysisRow): PlatformData | null {
  return (row.platform_data as unknown as PlatformData | null) ?? null;
}

/**
 * Run one pipeline step for an analysis. Called repeatedly by the client
 * (POST /api/analyses/:id/step) so no request exceeds the serverless time limit.
 */
export async function runNextStep(
  client: AnalysesClient,
  analysisId: string,
  userId: string,
  deps: PipelineDeps
): Promise<StepOutcome> {
  const row = await getAnalysis(client, analysisId, userId);
  if (!row) throw new PipelineError("NOT_FOUND", "Analysis not found.");

  if (row.status === "completed" || row.status === "failed") {
    return { analysisId, status: row.status, step: "done", progress: progressFor(row.status) };
  }

  const step = nextStep(row);
  if (step === "done") {
    await updateStatus(client, analysisId, userId, "completed");
    return {
      analysisId,
      status: "completed",
      step: "done",
      progress: progressFor("completed"),
    };
  }

  await updateStatus(client, analysisId, userId, STEP_STATUS[step]);

  try {
    switch (step) {
      case "parse": {
        const text = await readResumeText(client, row, deps.provider, userId);
        const redacted = redactPersonalData(text);
        const cacheKey = `parse:v1:${hashResumeText(redacted.text)}`;

        // Durable cache: a repeat of the same resume skips the LLM entirely.
        const cached = await getCachedJson(client, userId, cacheKey);
        if (cached) {
          await saveResult(client, analysisId, userId, { parsedResume: cached });
          await setResumeHash(client, analysisId, userId, hashResumeText(text));
          break;
        }

        const result = await parseResume(redacted.text, deps.provider);
        const parsedResume = {
          ...result.parsed,
          fallbackUsed: result.fallbackUsed,
        } as unknown as Json;
        await saveResult(client, analysisId, userId, { parsedResume });
        await setResumeHash(client, analysisId, userId, hashResumeText(text));
        // Never cache the rule-based fallback: the LLM may just have been down.
        if (!result.fallbackUsed) {
          await setCachedJson(client, userId, cacheKey, parsedResume);
        }
        break;
      }

      case "enrich": {
        const preferences = normalisePreferences(row.preferences ?? {});
        const platform = await enrichPlatform({
          githubUsername: (preferences as Record<string, unknown>).github_username as
            | string
            | undefined,
          linkedinText: (preferences as Record<string, unknown>).linkedin_text as
            | string
            | undefined,
          parsed: row.parsed_resume as unknown as ParsedResume | undefined,
          resumeText: await readResumeText(client, row, deps.provider, userId),
        });
        await saveResult(client, analysisId, userId, {
          platformData: platform as unknown as Json,
        });
        break;
      }

      case "score": {
        const role = getRole(row.target_role_id);
        if (!role) throw new PipelineError("INVALID_INPUT", "Unknown role.");
        const text = await readResumeText(client, row, deps.provider, userId);
        const scores = scoreProfile({
          parsed: row.parsed_resume as unknown as ParsedResume,
          resumeText: text,
          role,
          platform: platformOf(row),
        });
        await saveResult(client, analysisId, userId, { scores: scores as unknown as Json });
        break;
      }

      case "match": {
        const text = await readResumeText(client, row, deps.provider, userId);
        const parsed = row.parsed_resume as unknown as ParsedResume;
        const platform = platformOf(row);
        const candidates = config.roles.map((role) => ({
          role,
          profileFit: scoreProfile({ parsed, resumeText: text, role, platform }).profileFit,
        }));
        const preferences = normalisePreferences(row.preferences ?? {});
        const topRoles = matchRoles(candidates, preferences);
        await saveResult(client, analysisId, userId, { topRoles: topRoles as unknown as Json });
        break;
      }

      case "suggest": {
        const role = getRole(row.target_role_id);
        if (!role) throw new PipelineError("INVALID_INPUT", "Unknown role.");
        const text = await readResumeText(client, row, deps.provider, userId);
        const cacheKey = `suggest:v1:${hashResumeText(text)}:${role.id}`;

        const cached = await getCachedJson(client, userId, cacheKey);
        if (cached) {
          await saveResult(client, analysisId, userId, { suggestions: cached });
          await updateStatus(client, analysisId, userId, "completed");
          break;
        }

        const result = await generateSuggestions(
          {
            parsed: row.parsed_resume as unknown as ParsedResume,
            resumeText: text,
            role,
            scores: row.scores as unknown as Scores,
          },
          deps.provider
        );
        // Store a marker instead of null so the step is not retried forever.
        const stored = (result.suggestions ?? { unavailable: true }) as unknown as Json;
        await saveResult(client, analysisId, userId, { suggestions: stored });
        await updateStatus(client, analysisId, userId, "completed");
        if (result.suggestions) {
          await setCachedJson(client, userId, cacheKey, stored);
        }
        break;
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Analysis failed.";
    await updateStatus(client, analysisId, userId, "failed", message);
    if (error instanceof PipelineError || error instanceof ExtractError) throw error;
    throw new PipelineError("INTERNAL", message);
  }

  const updated = await getAnalysis(client, analysisId, userId);
  const status = updated?.status ?? STEP_STATUS[step];
  return { analysisId, status, step, progress: progressFor(status) };
}
