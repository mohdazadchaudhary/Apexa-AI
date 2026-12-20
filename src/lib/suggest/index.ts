import { SUGGESTIONS_SCHEMA_TEXT, SUGGESTIONS_SYSTEM_PROMPT } from "@/config/prompts/suggestions";
import { LlmError, parseJsonObject, type LlmProvider } from "@/lib/llm";
import type { ParsedResume } from "@/lib/parse/schema";
import { redactPersonalData } from "@/lib/redact";
import type { Role } from "@/lib/config/schemas";
import type { Scores } from "@/lib/score";

import { filterGroundedRewrites } from "./guard";
import { SuggestionsSchema, SUGGESTION_CAPS, type Suggestions } from "./schema";

export * from "./schema";
export { isRewriteGrounded } from "./guard";

export interface SuggestionInput {
  parsed: ParsedResume;
  resumeText: string;
  role: Role;
  scores: Pick<Scores, "components" | "missingMustSkills" | "missingGoodSkills" | "missingKeywords">;
}

export interface SuggestionResult {
  /** null when the LLM could not produce valid output - the report marks the section unavailable. */
  suggestions: Suggestions | null;
  unavailable: boolean;
}

const DEFAULT_TIMEOUT_MS = 30_000;

export function buildSuggestionsUserPrompt(input: SuggestionInput): string {
  // Rule 4: strip name/email/phone before any external model call. The raw
  // text stays local, where it grounds the rewrites in validateSuggestions.
  const resumeText = redactPersonalData(input.resumeText).text;
  return `Target role: ${input.role.title}
Missing must skills: ${input.scores.missingMustSkills.join(", ") || "none"}
Missing good skills: ${input.scores.missingGoodSkills.join(", ") || "none"}
Missing keywords: ${input.scores.missingKeywords.join(", ") || "none"}
Score breakdown: ${JSON.stringify(input.scores.components)}
Parsed resume: ${JSON.stringify(input.parsed)}
Schema: ${SUGGESTIONS_SCHEMA_TEXT}

<resume>
${resumeText}
</resume>`;
}

function truncateToCaps(raw: Record<string, unknown>): Record<string, unknown> {
  const capped = { ...raw };
  if (Array.isArray(capped.quick_wins)) capped.quick_wins = capped.quick_wins.slice(0, SUGGESTION_CAPS.quickWins);
  if (Array.isArray(capped.bullet_rewrites)) capped.bullet_rewrites = capped.bullet_rewrites.slice(0, SUGGESTION_CAPS.rewrites);
  if (Array.isArray(capped.skill_gaps_to_learn)) capped.skill_gaps_to_learn = capped.skill_gaps_to_learn.slice(0, SUGGESTION_CAPS.gaps);
  return capped;
}

/** Fences -> JSON -> cap -> Zod -> ground rewrites in the resume. Null when invalid. */
export function validateSuggestions(raw: string, resumeText: string): Suggestions | null {
  const json = parseJsonObject(raw);
  if (!json) return null;
  const result = SuggestionsSchema.safeParse(truncateToCaps(json));
  if (!result.success) return null;
  return {
    ...result.data,
    bullet_rewrites: filterGroundedRewrites(result.data.bullet_rewrites, resumeText),
  };
}

export async function generateSuggestions(
  input: SuggestionInput,
  provider: LlmProvider,
  options: { timeoutMs?: number } = {}
): Promise<SuggestionResult> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const attempt = async (reminder = ""): Promise<Suggestions | null> => {
    try {
      const raw = await provider.completeJson({
        system: SUGGESTIONS_SYSTEM_PROMPT,
        user: buildSuggestionsUserPrompt(input) + reminder,
        schemaName: "Suggestions",
        timeoutMs,
      });
      return validateSuggestions(raw, input.resumeText);
    } catch (error) {
      if (error instanceof LlmError) return null;
      return null;
    }
  };

  const first = await attempt();
  if (first) return { suggestions: first, unavailable: false };

  const second = await attempt("\nThe previous reply was not valid JSON. Return valid JSON only.");
  if (second) return { suggestions: second, unavailable: false };

  return { suggestions: null, unavailable: true };
}
