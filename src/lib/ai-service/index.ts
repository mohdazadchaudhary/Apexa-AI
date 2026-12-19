/**
 * The AI Resume Improver is powered by the open-source model, never the
 * application's main LLM. This module is the only place that decides which
 * model serves the improver, so the model can be swapped without touching
 * the application (architecture rule: modular, no client-side credentials).
 */
import { GeminiProvider, LlmError, OllamaProvider, type LlmProvider } from "@/lib/llm";

export type ResumeImproverProviderId = "ollama" | "gemini";

/** `ollama` (open-source model, default) or `gemini` as an emergency fallback. */
export function getResumeImproverProviderId(): ResumeImproverProviderId {
  const raw = process.env.RESUME_IMPROVER_PROVIDER?.toLowerCase();
  return raw === "gemini" ? "gemini" : "ollama";
}

/**
 * Server-only factory for the improver model. The frontend only ever talks to
 * /api/improve, never to this provider - credentials stay on the server.
 */
export function getResumeImproverProvider(): LlmProvider {
  if (getResumeImproverProviderId() === "gemini") {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new LlmError("LLM_UNAVAILABLE", "GEMINI_API_KEY is not set.");
    return new GeminiProvider(apiKey);
  }

  // Open-source model served by Ollama (or any compatible endpoint).
  return new OllamaProvider(
    process.env.OPEN_MODEL_BASE_URL ?? process.env.OLLAMA_BASE_URL,
    process.env.OPEN_MODEL_NAME ?? process.env.OLLAMA_MODEL
  );
}
