import { LlmError, type LlmCompleteArgs, type LlmProvider } from "./types";

const API_BASE = "https://generativelanguage.googleapis.com/v1beta";
const DEFAULT_MODEL = "gemini-3.5-flash-lite";

interface GeminiPart {
  text?: string;
  /** Reasoning parts of thinking models - never part of the answer. */
  thought?: boolean;
  inline_data?: { mime_type: string; data: string };
}

interface GeminiResponse {
  candidates?: { content?: { parts?: GeminiPart[] } }[];
}

function isTimeout(error: unknown): boolean {
  return error instanceof Error && error.name === "TimeoutError";
}

export class GeminiProvider implements LlmProvider {
  private readonly model: string;

  constructor(
    private readonly apiKey: string,
    model: string = process.env.GEMINI_MODEL ?? DEFAULT_MODEL
  ) {
    this.model = model;
  }

  async completeJson({ system, user, timeoutMs, file }: LlmCompleteArgs): Promise<string> {
    const parts: GeminiPart[] = [{ text: `${system}\n\n${user}` }];
    if (file) {
      parts.push({
        inline_data: { mime_type: file.mimeType, data: Buffer.from(file.data).toString("base64") },
      });
    }

    let response: Response;
    try {
      response = await fetch(`${API_BASE}/models/${this.model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": this.apiKey },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: { temperature: 0.1, responseMimeType: "application/json" },
        }),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      if (isTimeout(error)) throw new LlmError("LLM_TIMEOUT", "The AI provider timed out.");
      throw new LlmError("LLM_UNAVAILABLE", "Could not reach the AI provider.");
    }

    if (!response.ok) {
      throw new LlmError("LLM_UNAVAILABLE", `AI provider error (${response.status}).`);
    }

    const data = (await response.json()) as GeminiResponse;
    const text =
      data.candidates?.[0]?.content?.parts
        ?.filter((part) => !part.thought)
        .map((part) => part.text ?? "")
        .join("") ?? "";
    if (!text.trim()) {
      throw new LlmError("LLM_UNAVAILABLE", "The AI provider returned an empty response.");
    }
    return text;
  }
}
