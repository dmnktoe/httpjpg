import { env } from "@httpjpg/env";

import { isGithubUsername } from "@/lib/integrations/github";
import { readGithubActivity, WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
import { getWidgetConfig } from "@/lib/queries/widgets";
import {
  resolveWidgetSetting,
  widgetConfigUnavailable,
  widgetNotConfigured,
  widgetPayload,
  widgetRoute,
  widgetUpstreamError,
} from "@/lib/widget-route";

export const GET = widgetRoute(
  { route: "github", label: "GitHub activity" },
  async ({ isDraft }) => {
    const { githubEnabled } = await getWidgetConfig();
    if (!githubEnabled) {
      return widgetNotConfigured("GitHub", "github_enabled");
    }

    const username = await resolveWidgetSetting({
      field: "github_username",
      validate: isGithubUsername,
    });
    if (username.status === "unavailable") {
      return widgetConfigUnavailable();
    }
    if (username.status === "missing") {
      return widgetNotConfigured("GitHub username", "github_username");
    }

    const result = await readGithubActivity(username.value, env.GITHUB_API_TOKEN);
    if (!result.ok) {
      return widgetUpstreamError("GitHub", result);
    }

    return widgetPayload(result.status, { isDraft, maxAge: WIDGET_MAX_AGE.github });
  },
);
