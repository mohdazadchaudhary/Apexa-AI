import { LlmError, type LlmCompleteArgs, type LlmProvider } from "./types";

interface OllamaResponse {
  message?: { content?: string };
}

function isTimeout(error: unknown): boolean {
  return error instanceof Error && error.name === "TimeoutError";
}

export class OllamaProvider implements LlmProvider {
  private readonly baseUrl: string;
  private readonly model: string;

  constructor(
    baseUrl: string = process.env.OLLAMA_BASE_URL ?? "http://localhost:11434",
    model: string = process.env.OLLAMA_MODEL ?? "llama3.1"
  ) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.model = model;
  }

  async completeJson({ system, user, timeoutMs }: LlmCompleteArgs): Promise<string> {
    // `file` is ignored: local text models have no document input.
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: this.model,
          stream: false,
          format: "json",
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
          options: { temperature: 0.1 },
        }),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      if (isTimeout(error)) throw new LlmError("LLM_TIMEOUT", "Ollama timed out.");
      throw new LlmError("LLM_UNAVAILABLE", "Could not reach Ollama. Is it running?");
    }

    if (!response.ok) {
      throw new LlmError("LLM_UNAVAILABLE", `Ollama error (${response.status}).`);
    }

    const data = (await response.json()) as OllamaResponse;
    const text = data.message?.content ?? "";
    if (!text.trim()) {
      throw new LlmError("LLM_UNAVAILABLE", "Ollama returned an empty response.");
    }
    return text;
  }
}
