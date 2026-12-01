import { env } from "@httpjpg/env";
import { captureServerException } from "@httpjpg/observability/sentry/server.ts";

import { API_ERROR, jsonError } from "@/lib/api-error";
import { fetchRecentTrophies, isPsnUsername } from "@/lib/integrations/psn-trophies";
import { WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
import {
  resolveWidgetSetting,
  settingValue,
  widgetMissingEnv,
  widgetPayload,
  widgetRoute,
} from "@/lib/widget-route";

export const GET = widgetRoute(
  { route: "psn-trophies", label: "PSN trophies" },
  async ({ isDraft }) => {
    if (!env.PSN_NPSSO) {
      return widgetMissingEnv("PSN", "PSN_NPSSO");
    }

    // Optional: it only narrows the lookup; PSN_NPSSO alone names the account.
    const username = await resolveWidgetSetting({
      field: "psn_username",
      validate: isPsnUsername,
    });

    const result = await fetchRecentTrophies(env.PSN_NPSSO, settingValue(username));
    if (!result.ok) {
      if (result.reportable) {
        console.warn(`PSN trophy fetch failed (${result.reason}): ${result.message}`, result.error);
        captureServerException(result.error, {
          tags: { route: "psn-trophies", reason: result.reason },
        });
      }
      return jsonError(API_ERROR.upstream, result.status, {
        message: "Failed to fetch PSN trophies",
        reason: result.reason,
      });
    }

    return widgetPayload(
      { trophies: result.trophies, avatar: result.avatar },
      { isDraft, maxAge: WIDGET_MAX_AGE.psnTrophies },
    );
  },
);
