import { PARSED_RESUME_SCHEMA_TEXT, PARSER_SYSTEM_PROMPT } from "@/config/prompts/parser";
import { parseJsonObject, type LlmProvider } from "@/lib/llm";

import { fallbackParse } from "./fallback";
import { normaliseParsedResume } from "./normalise-skills";
import { ParsedResumeSchema, type ParsedResume } from "./schema";

export { ParsedResumeSchema, SKILL_CATEGORIES, type ParsedResume } from "./schema";
export { canonicalSkill, normaliseSkills } from "./normalise-skills";
export { fallbackParse } from "./fallback";

export interface ParseResult {
  parsed: ParsedResume;
  fallbackUsed: boolean;
}

const DEFAULT_TIMEOUT_MS = 30_000;

export function buildParserUserPrompt(redactedText: string): string {
  return `Schema: ${PARSED_RESUME_SCHEMA_TEXT}

<resume>
${redactedText}
</resume>`;
}

/** Strip fences, JSON.parse and Zod-validate an LLM reply. Null when invalid. */
export function validateParsedResume(raw: string): ParsedResume | null {
  const json = parseJsonObject(raw);
  if (!json) return null;
  const result = ParsedResumeSchema.safeParse(json);
  return result.success ? result.data : null;
}

/**
 * LLM parse -> Zod validate -> retry once -> rule-based fallback.
 * Never throws for bad model output; only provider errors bubble into the fallback.
 */
export async function parseResume(
  redactedText: string,
  provider: LlmProvider,
  options: { timeoutMs?: number } = {}
): Promise<ParseResult> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const attempt = async (reminder = ""): Promise<ParsedResume | null> => {
    try {
      const raw = await provider.completeJson({
        system: PARSER_SYSTEM_PROMPT,
        user: buildParserUserPrompt(redactedText) + reminder,
        schemaName: "ParsedResume",
        timeoutMs,
      });
      return validateParsedResume(raw);
    } catch {
      return null;
    }
  };

  const first = await attempt();
  if (first) return { parsed: normaliseParsedResume(first), fallbackUsed: false };

  const second = await attempt("\nThe previous reply was not valid JSON. Return valid JSON only.");
  if (second) return { parsed: normaliseParsedResume(second), fallbackUsed: false };

  return { parsed: fallbackParse(redactedText), fallbackUsed: true };
}
