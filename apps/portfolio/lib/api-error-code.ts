// Clients branch on these codes, while the human `message` is free to change.
export const API_ERROR = {
  rateLimited: "rate_limited",
  forbidden: "forbidden",
  unauthorized: "unauthorized",
  notFound: "not_found",
  internal: "internal_error",
  configUnavailable: "config_unavailable",
  notConfigured: "not_configured",
  upstream: "upstream_unavailable",
  upstreamUnauthorized: "upstream_unauthorized",
  upstreamRateLimited: "upstream_rate_limited",
  invalidJson: "invalid_json",
  invalidBody: "invalid_body",
  uploadNotAllowed: "upload_not_allowed",
  missingQuestion: "missing_question",
  questionTooLong: "question_too_long",
  aiUnavailable: "ai_unavailable",
  retrievalFailed: "retrieval_failed",
} as const;

// `reason` of an upstream failure while finishing an upload: the file never reached Storyblok,
// so a retry has to upload it again.
export const UPLOAD_UNFINISHED_REASON = "upload_unfinished";

export type ApiErrorCode = (typeof API_ERROR)[keyof typeof API_ERROR];

export interface ApiErrorBody {
  error: ApiErrorCode;
  message?: string;
  reason?: string;
}

const API_ERROR_CODES: ReadonlySet<string> = new Set(Object.values(API_ERROR));

export function isApiErrorCode(value: unknown): value is ApiErrorCode {
  return typeof value === "string" && API_ERROR_CODES.has(value);
}

export function readApiError(payload: unknown): ApiErrorBody | null {
  if (typeof payload !== "object" || payload === null) {
    return null;
  }
  const { error, message, reason } = payload as Record<string, unknown>;
  if (!isApiErrorCode(error)) {
    return null;
  }
  const body: ApiErrorBody = { error };
  if (typeof message === "string" && message) {
    body.message = message;
  }
  if (typeof reason === "string" && reason) {
    body.reason = reason;
  }
  return body;
}
