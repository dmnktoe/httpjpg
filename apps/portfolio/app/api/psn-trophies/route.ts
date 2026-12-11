import { env } from "@httpjpg/env";

import { API_ERROR, jsonError } from "@/lib/api-error";
import { isPsnUsername } from "@/lib/integrations/psn-trophies";
import { readPsnTrophies, WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
import { getWidgetConfig } from "@/lib/queries/widgets";
import {
  resolveWidgetSetting,
  settingValue,
  widgetMissingEnv,
  widgetNotConfigured,
  widgetPayload,
  widgetRoute,
} from "@/lib/widget-route";

export const GET = widgetRoute(
  { route: "psn-trophies", label: "PSN trophies" },
  async ({ isDraft }) => {
    const { psnEnabled, psnTrophyEnabled } = await getWidgetConfig();
    if (!psnEnabled && !psnTrophyEnabled) {
      return widgetNotConfigured("PSN trophies", "psn_enabled or psn_trophy_enabled");
    }

    if (!env.PSN_NPSSO) {
      return widgetMissingEnv("PSN", "PSN_NPSSO");
    }

    const username = await resolveWidgetSetting({
      field: "psn_username",
      validate: isPsnUsername,
    });

    const result = await readPsnTrophies(env.PSN_NPSSO, settingValue(username));
    if (!result.ok) {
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
