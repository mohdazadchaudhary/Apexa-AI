import { ZodError } from "zod";

import { ExtractError } from "@/lib/extract";
import { LlmError } from "@/lib/llm";
import { RepositoryError } from "@/lib/supabase/repositories/analyses";

export type ApiErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "FILE_TOO_LARGE"
  | "UNSUPPORTED_FILE"
  | "INVALID_INPUT"
  | "SCANNED_FILE"
  | "RATE_LIMITED"
  | "LLM_UNAVAILABLE"
  | "INTERNAL";

const STATUS: Record<ApiErrorCode, number> = {
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  FILE_TOO_LARGE: 413,
  UNSUPPORTED_FILE: 415,
  INVALID_INPUT: 422,
  SCANNED_FILE: 422,
  RATE_LIMITED: 429,
  LLM_UNAVAILABLE: 503,
  INTERNAL: 500,
};

/** The one error shape every endpoint returns (docs/04). */
export function apiError(
  code: ApiErrorCode,
  message: string,
  details?: Record<string, unknown>
): Response {
  return Response.json(
    { error: { code, message, ...(details ? { details } : {}) } },
    { status: STATUS[code] }
  );
}

export function toApiError(error: unknown): Response {
  if (error instanceof ExtractError) return apiError(error.code, error.message);

  if (error instanceof RepositoryError) {
    return error.code === "NOT_FOUND"
      ? apiError("NOT_FOUND", error.message)
      : apiError("INTERNAL", "A database error occurred.");
  }

  if (error instanceof LlmError) {
    return apiError("LLM_UNAVAILABLE", error.message);
  }

  if (error instanceof ZodError) {
    return apiError("INVALID_INPUT", error.issues[0]?.message ?? "Invalid input.");
  }

  if (error instanceof SyntaxError) {
    return apiError("INVALID_INPUT", "Malformed JSON in the request.");
  }

  console.error(error);
  return apiError("INTERNAL", "Something went wrong.");
}
