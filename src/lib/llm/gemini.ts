import { LlmError, type LlmCompleteArgs, type LlmProvider } from "./types";

const API_BASE = "https://generativelanguage.googleapis.com/v1beta";
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-2.5-flash";
const TRANSIENT_STATUSES = new Set([429, 500, 502, 503, 504]);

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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class GeminiProvider implements LlmProvider {
  private readonly model: string;

  constructor(
    private readonly apiKey: string,
    model: string = process.env.GEMINI_MODEL ?? DEFAULT_MODEL
  ) {
    this.model = model;
  }

  private async requestModel(
    model: string,
    parts: GeminiPart[],
    timeoutMs: number
  ): Promise<Response> {
    try {
      return await fetch(`${API_BASE}/models/${model}:generateContent`, {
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
  }

  async completeJson({ system, user, timeoutMs, file }: LlmCompleteArgs): Promise<string> {
    const parts: GeminiPart[] = [{ text: `${system}\n\n${user}` }];
    if (file) {
      parts.push({
        inline_data: { mime_type: file.mimeType, data: Buffer.from(file.data).toString("base64") },
      });
    }

    const modelsToTry =
      this.model === FALLBACK_MODEL ? [this.model] : [this.model, FALLBACK_MODEL];

    let lastStatus = 503;

    for (let i = 0; i < modelsToTry.length; i++) {
      const model = modelsToTry[i]!;
      let response = await this.requestModel(model, parts, timeoutMs);

      // Brief retry on transient overload/rate-limit before falling back
      if (!response.ok && TRANSIENT_STATUSES.has(response.status)) {
        await sleep(Math.min(350, Math.floor(timeoutMs / 4)));
        response = await this.requestModel(model, parts, timeoutMs);
      }

      if (response.ok) {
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

      lastStatus = response.status;
      // Only try fallback model on transient capacity errors or unavailable model (404)
      if (!TRANSIENT_STATUSES.has(response.status) && response.status !== 404) {
        break;
      }
    }

    if (lastStatus === 503 || lastStatus === 429) {
      throw new LlmError(
        "LLM_UNAVAILABLE",
        `The AI service is temporarily busy (${lastStatus}). Please try again in a few seconds.`
      );
    }

    throw new LlmError("LLM_UNAVAILABLE", `AI provider error (${lastStatus}).`);
  }
}
