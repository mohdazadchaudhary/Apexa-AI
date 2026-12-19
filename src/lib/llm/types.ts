export interface LlmFileInput {
  mimeType: string;
  data: Uint8Array;
}

export interface LlmCompleteArgs {
  system: string;
  user: string;
  schemaName: string;
  timeoutMs: number;
  /** Optional original file (e.g. a scanned resume) for multimodal providers. */
  file?: LlmFileInput;
}

export interface LlmProvider {
  completeJson(args: LlmCompleteArgs): Promise<string>;
}

export type LlmErrorCode = "LLM_UNAVAILABLE" | "LLM_TIMEOUT";

export class LlmError extends Error {
  readonly code: LlmErrorCode;

  constructor(code: LlmErrorCode, message: string) {
    super(message);
    this.name = "LlmError";
    this.code = code;
  }
}
