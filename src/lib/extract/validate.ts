import { ExtractError } from "./errors";

export const MAX_FILE_BYTES = 5 * 1024 * 1024;

export type SupportedFileType = "pdf" | "docx";

export interface ResumeFile {
  name: string;
  size: number;
  buffer: Uint8Array;
}

function ascii(buffer: Uint8Array, length: number): string {
  return new TextDecoder("latin1").decode(buffer.subarray(0, length));
}

/**
 * Check extension AND magic bytes - an image renamed to .pdf must be rejected.
 * Returns the detected file type.
 */
export function validateResumeFile(file: ResumeFile): SupportedFileType {
  if (file.size > MAX_FILE_BYTES) {
    throw new ExtractError("FILE_TOO_LARGE", "Max file size is 5 MB.");
  }

  const extension = file.name.toLowerCase().split(".").pop();
  const head = ascii(file.buffer, 5);

  if (extension === "pdf" && head.startsWith("%PDF-")) return "pdf";

  const isZip = head.startsWith("PK\u0003\u0004");
  const hasDocxPart = new TextDecoder("latin1")
    .decode(file.buffer)
    .includes("[Content_Types].xml");
  if (extension === "docx" && isZip && hasDocxPart) return "docx";

  throw new ExtractError("UNSUPPORTED_FILE", "Only PDF and DOCX resumes are supported.");
}
