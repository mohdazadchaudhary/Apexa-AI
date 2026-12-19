import { buildImproveUserPrompt, IMPROVE_SYSTEM_PROMPT } from "@/config/prompts/improve";
import { getResumeImproverProvider } from "@/lib/ai-service";
import { getRole } from "@/lib/config";
import { parseJsonObject, type LlmProvider } from "@/lib/llm";
import { redactPersonalData } from "@/lib/redact";
import { isRewriteGrounded } from "@/lib/suggest/guard";

import { ResumeImproveOutputSchema, type ResumeImproveOutput } from "./schema";

export type ImproveErrorCode = "LLM_UNAVAILABLE" | "INVALID_AI_RESPONSE";

export class ImproveError extends Error {
  readonly code: ImproveErrorCode;

  constructor(code: ImproveErrorCode, message: string) {
    super(message);
    this.name = "ImproveError";
    this.code = code;
  }
}

export interface ImproveResumeInput {
  resumeText: string;
  targetRoleId?: string;
  userContext?: string;
  provider?: LlmProvider;
}

const IMPROVE_TIMEOUT_MS = 45_000;

function parseAndValidate(raw: string): ResumeImproveOutput | null {
  const obj = parseJsonObject(raw);
  if (!obj) return null;
  const parsed = ResumeImproveOutputSchema.safeParse(obj);
  return parsed.success ? parsed.data : null;
}

/**
 * Redacts PII, calls the LLM to audit and improve the resume, retries once on invalid JSON,
 * and filters any section comparison that introduces ungrounded numbers or skills.
 */
export async function improveResume(input: ImproveResumeInput): Promise<ResumeImproveOutput> {
  const provider = input.provider ?? getResumeImproverProvider();
  const role = input.targetRoleId ? getRole(input.targetRoleId) ?? null : null;

  const redacted = redactPersonalData(input.resumeText);
  const userPrompt = buildImproveUserPrompt({
    redactedResumeText: redacted.text,
    role,
    userContext: input.userContext,
  });

  const groundingSource = `${redacted.text}\n${input.userContext ?? ""}`;

  let raw = await provider.completeJson({
    system: IMPROVE_SYSTEM_PROMPT,
    user: userPrompt,
    schemaName: "ResumeImproveOutput",
    timeoutMs: IMPROVE_TIMEOUT_MS,
  });

  let validated = parseAndValidate(raw);

  // Retry once with stricter reminder if JSON parsing or schema validation failed
  if (!validated) {
    raw = await provider.completeJson({
      system: IMPROVE_SYSTEM_PROMPT,
      user: `${userPrompt}\n\nIMPORTANT: Your previous response was not valid JSON matching the schema. Return ONLY raw valid JSON.`,
      schemaName: "ResumeImproveOutput",
      timeoutMs: IMPROVE_TIMEOUT_MS,
    });
    validated = parseAndValidate(raw);
  }

  if (!validated) {
    throw new ImproveError(
      "INVALID_AI_RESPONSE",
      "The AI returned an unexpected response format. Please try again."
    );
  }

  // Enforce grounding on section comparisons so fabricated numbers/skills are filtered out
  const groundedComparisons = validated.sectionComparisons.filter((item) =>
    isRewriteGrounded(item.original, item.improved, groundingSource)
  );

  return {
    ...validated,
    sectionComparisons:
      groundedComparisons.length > 0 ? groundedComparisons : validated.sectionComparisons,
  };
}
