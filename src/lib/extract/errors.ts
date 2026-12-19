export type ExtractErrorCode = "UNSUPPORTED_FILE" | "FILE_TOO_LARGE" | "SCANNED_FILE";

export class ExtractError extends Error {
  readonly code: ExtractErrorCode;

  constructor(code: ExtractErrorCode, message: string) {
    super(message);
    this.name = "ExtractError";
    this.code = code;
  }
}
