import { GeminiProvider } from "./gemini";
import { OllamaProvider } from "./ollama";
import { LlmError, type LlmProvider } from "./types";

export * from "./json";
export * from "./types";
export { GeminiProvider } from "./gemini";
export { OllamaProvider } from "./ollama";

/** Pick the provider from env: gemini (default) or ollama for an offline backup. */
export function getLlmProvider(): LlmProvider {
  const kind = process.env.LLM_PROVIDER ?? "gemini";
  if (kind === "ollama") return new OllamaProvider();

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new LlmError("LLM_UNAVAILABLE", "GEMINI_API_KEY is not set.");
  return new GeminiProvider(apiKey);
}
