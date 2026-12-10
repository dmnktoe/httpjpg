import { NextResponse } from "next/server";

import type { ApiErrorBody, ApiErrorCode } from "./api-error-code";

export { API_ERROR, type ApiErrorBody, type ApiErrorCode } from "./api-error-code";

export interface JsonErrorOptions {
  message?: string;
  reason?: string;
  headers?: HeadersInit;
}

export function jsonError(
  error: ApiErrorCode,
  status: number,
  { message, reason, headers }: JsonErrorOptions = {},
): NextResponse<ApiErrorBody> {
  const body: ApiErrorBody = { error };
  if (message) {
    body.message = message;
  }
  if (reason) {
    body.reason = reason;
  }
  return NextResponse.json(body, { status, headers });
}
