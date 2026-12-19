import mammoth from "mammoth";
import { extractText, getDocumentProxy } from "unpdf";

import { ExtractError } from "./errors";
import { normaliseText } from "./normalise";
import { validateResumeFile, type ResumeFile, type SupportedFileType } from "./validate";

export { ExtractError } from "./errors";
export { normaliseText } from "./normalise";
export { MAX_FILE_BYTES, validateResumeFile, type ResumeFile } from "./validate";

/** Below this, the file is probably a scan (image-only PDF). */
export const MIN_EXTRACTED_CHARS = 200;

export interface ExtractResult {
  text: string;
  charCount: number;
  type: SupportedFileType;
}

async function extractPdfText(buffer: Uint8Array): Promise<string> {
  const pdf = await getDocumentProxy(buffer);
  const { text } = await extractText(pdf, { mergePages: true });
  return text;
}

async function extractDocxText(buffer: Uint8Array): Promise<string> {
  const { value } = await mammoth.extractRawText({ buffer: Buffer.from(buffer) });
  return value;
}

/** Raw text without the length check, so callers can attempt OCR on a scan. */
export async function extractRawText(
  file: ResumeFile
): Promise<{ text: string; type: SupportedFileType }> {
  const type = validateResumeFile(file);
  const raw = type === "pdf" ? await extractPdfText(file.buffer) : await extractDocxText(file.buffer);
  return { text: normaliseText(raw), type };
}

export async function extractResumeText(file: ResumeFile): Promise<ExtractResult> {
  const { text, type } = await extractRawText(file);

  if (text.length < MIN_EXTRACTED_CHARS) {
    throw new ExtractError(
      "SCANNED_FILE",
      "We could barely read text from this file - it may be a scanned image. Upload a text-based PDF or DOCX."
    );
  }

  return { text, charCount: text.length, type };
}
