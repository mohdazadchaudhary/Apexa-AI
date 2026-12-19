import { OCR_SCHEMA_TEXT, OCR_SYSTEM_PROMPT } from "@/config/prompts/parser";
import { parseJsonObject, type LlmProvider } from "@/lib/llm";

import { normaliseText } from "./normalise";
import { validateResumeFile, type ResumeFile } from "./validate";

const MIME_BY_TYPE = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
} as const;

/**
 * OCR fallback for scan-like files: the multimodal LLM reads the original
 * file (PDF/DOCX) and returns the text. Returns "" when it cannot.
 */
export async function ocrResumeText(
  file: ResumeFile,
  provider: LlmProvider,
  timeoutMs = 60_000
): Promise<string> {
  const type = validateResumeFile(file);

  const raw = await provider.completeJson({
    system: OCR_SYSTEM_PROMPT,
    user: `Schema: ${OCR_SCHEMA_TEXT}`,
    schemaName: "OcrText",
    timeoutMs,
    file: { mimeType: MIME_BY_TYPE[type], data: file.buffer },
  });

  const json = parseJsonObject(raw);
  return typeof json?.text === "string" ? normaliseText(json.text) : "";
}
