import { afterEach, describe, expect, it, vi } from "vitest";

import { GeminiProvider, LlmError, OllamaProvider } from "@/lib/llm";

const args = { system: "sys", user: "usr", schemaName: "X", timeoutMs: 1000 };

afterEach(() => {
  vi.unstubAllGlobals();
});

function geminiReply(text: string): Response {
  return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }), {
    status: 200,
  });
}

describe("GeminiProvider", () => {
  it("returns the model text", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => geminiReply('{"ok":true}')));
    await expect(new GeminiProvider("key", "gemini-test").completeJson(args)).resolves.toBe(
      '{"ok":true}'
    );
  });

  it("ignores thought parts from thinking models", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              candidates: [
                {
                  content: {
                    parts: [
                      { text: "let me think about this", thought: true },
                      { text: '{"ok":true}' },
                    ],
                  },
                },
              ],
            }),
            { status: 200 }
          )
      )
    );
    await expect(new GeminiProvider("key").completeJson(args)).resolves.toBe('{"ok":true}');
  });

  it("maps HTTP errors to LLM_UNAVAILABLE", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 500 })));
    await expect(new GeminiProvider("key").completeJson(args)).rejects.toMatchObject({
      name: "LlmError",
      code: "LLM_UNAVAILABLE",
    });
  });

  it("retries and falls back to secondary model on 503", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("overloaded", { status: 503 }))
      .mockResolvedValueOnce(new Response("overloaded", { status: 503 }))
      .mockResolvedValueOnce(geminiReply('{"recovered":true}'));
    vi.stubGlobal("fetch", fetchMock);

    await expect(new GeminiProvider("key", "gemini-3.5-flash-lite").completeJson(args)).resolves.toBe(
      '{"recovered":true}'
    );
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("maps abort timeouts to LLM_TIMEOUT", async () => {
    const timeout = Object.assign(new Error("timed out"), { name: "TimeoutError" });
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(timeout)));
    await expect(new GeminiProvider("key").completeJson(args)).rejects.toMatchObject({
      code: "LLM_TIMEOUT",
    });
  });

  it("sends the original file as inline data when provided", async () => {
    let captured: RequestInit | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit) => {
        captured = init;
        return geminiReply("{}");
      })
    );
    await new GeminiProvider("key").completeJson({
      ...args,
      file: { mimeType: "application/pdf", data: new Uint8Array([1, 2, 3]) },
    });
    const body = JSON.parse(String(captured?.body)) as {
      contents: { parts: { inline_data?: { mime_type: string; data: string } }[] }[];
    };
    expect(body.contents[0]?.parts[1]?.inline_data?.mime_type).toBe("application/pdf");
    expect(body.contents[0]?.parts[1]?.inline_data?.data).toBe(Buffer.from([1, 2, 3]).toString("base64"));
  });
});

describe("OllamaProvider", () => {
  it("returns the message content", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ message: { content: '{"a":1}' } }), { status: 200 })
      )
    );
    await expect(new OllamaProvider("http://localhost:11434").completeJson(args)).resolves.toBe(
      '{"a":1}'
    );
  });

  it("is an LlmError when unreachable", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Promise.reject(new Error("ECONNREFUSED")))
    );
    await expect(new OllamaProvider().completeJson(args)).rejects.toBeInstanceOf(LlmError);
  });
});
