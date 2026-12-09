import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import type { SbConfigStory } from "@httpjpg/storyblok-ui";
import { draftMode } from "next/headers";
import { connection, type NextRequest, NextResponse } from "next/server";

import { API_ERROR, type ApiErrorBody, jsonError } from "./api-error";
import { widgetCacheHeaders } from "./cache-headers";
import { getConfig } from "./queries/config";
import { enforceRateLimit } from "./rate-limit";

export type WidgetSetting =
  | { status: "ok"; value: string }
  | { status: "missing" }
  | { status: "unavailable" };

export interface WidgetSettingOptions {
  field: keyof SbConfigStory;
  validate: (value: string) => boolean;
}

export async function resolveWidgetSetting({
  field,
  validate,
}: WidgetSettingOptions): Promise<WidgetSetting> {
  const config = await getConfig();
  if (!config) {
    return { status: "unavailable" };
  }

  const value = config[field];
  if (typeof value !== "string" || !value) {
    return { status: "missing" };
  }
  if (!validate(value)) {
    console.warn(`Ignoring malformed ${field} from Storyblok config`);
    return { status: "missing" };
  }

  return { status: "ok", value };
}

export function settingValue(setting: WidgetSetting): string | undefined {
  return setting.status === "ok" ? setting.value : undefined;
}

export interface WidgetPayloadOptions {
  isDraft: boolean;
  maxAge: number;
}

export function widgetPayload(
  data: unknown,
  { isDraft, maxAge }: WidgetPayloadOptions,
): NextResponse {
  return NextResponse.json(data, { headers: widgetCacheHeaders(isDraft, maxAge) });
}

export function widgetConfigUnavailable(): NextResponse<ApiErrorBody> {
  return jsonError(API_ERROR.configUnavailable, 503, {
    message: "Could not load the Storyblok config story",
  });
}

export function widgetNotConfigured(label: string, field: string): NextResponse<ApiErrorBody> {
  return jsonError(API_ERROR.notConfigured, 501, {
    message: `${label} is missing: set ${field} in the Storyblok config story`,
  });
}

export function widgetMissingEnv(label: string, variable: string): NextResponse<ApiErrorBody> {
  return jsonError(API_ERROR.notConfigured, 501, {
    message: `${label} is missing: set ${variable} to enable this widget`,
  });
}

export function widgetUpstreamError(
  label: string,
  failure: { status: number; message: string },
): NextResponse<ApiErrorBody> {
  console.warn(`${label} error: ${failure.status} - ${failure.message}`);
  return jsonError(API_ERROR.upstream, failure.status, { message: failure.message });
}

export interface WidgetRouteContext {
  isDraft: boolean;
}

export interface WidgetRouteOptions {
  route: string;
  label: string;
}

export function widgetRoute(
  { route, label }: WidgetRouteOptions,
  handler: (context: WidgetRouteContext) => Promise<NextResponse>,
): (request: NextRequest) => Promise<NextResponse> {
  return async function handleWidgetRequest(request: NextRequest): Promise<NextResponse> {
    // Without it Cache Components prerenders the handler and skips both checks.
    await connection();
    const limited = await enforceRateLimit(request);
    if (limited) {
      return limited;
    }

    const { isEnabled: isDraft } = await draftMode();

    try {
      return await handler({ isDraft });
    } catch (error) {
      console.error(`${route} API error:`, error);
      captureServerException(error, { tags: { route } });
      return jsonError(API_ERROR.internal, 500, { message: `Failed to fetch ${label}` });
    }
  };
}
