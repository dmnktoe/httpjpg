import { env } from "@httpjpg/env";

import { isGithubUsername } from "@/lib/integrations/github";
import {
  readGithubCommitDays,
  readWakatimeDays,
  WIDGET_MAX_AGE,
} from "@/lib/queries/widget-status";
import { getWidgetConfig } from "@/lib/queries/widgets";
import {
  resolveWidgetSetting,
  settingValue,
  widgetConfigUnavailable,
  widgetNotConfigured,
  widgetPayload,
  widgetRoute,
  widgetUpstreamError,
} from "@/lib/widget-route";

export const GET = widgetRoute({ route: "activity", label: "activity" }, async ({ isDraft }) => {
  const { activityMonitorEnabled } = await getWidgetConfig();
  if (!activityMonitorEnabled) {
    return widgetNotConfigured("Activity monitor", "activity_monitor_enabled");
  }

  const setting = await resolveWidgetSetting({
    field: "github_username",
    validate: isGithubUsername,
  });
  if (setting.status === "unavailable") {
    return widgetConfigUnavailable();
  }
  const username = settingValue(setting);
  const apiKey = env.WAKATIME_API_KEY;
  if (!username && !apiKey) {
    return widgetNotConfigured("GitHub username (or WAKATIME_API_KEY)", "github_username");
  }

  const [github, wakatime] = await Promise.all([
    username ? readGithubCommitDays(username, env.GITHUB_API_TOKEN) : null,
    apiKey ? readWakatimeDays(apiKey) : null,
  ]);
  const commits = github?.ok ? github.days : null;
  const coding = wakatime?.ok ? wakatime.days : null;
  if (!commits && !coding) {
    const failure =
      (github && !github.ok ? github : null) ?? (wakatime && !wakatime.ok ? wakatime : null);
    if (failure) {
      return widgetUpstreamError(github && !github.ok ? "GitHub" : "WakaTime", failure);
    }
  }

  return widgetPayload(
    { commits, coding, profileUrl: github?.ok ? github.profileUrl : null },
    { isDraft, maxAge: WIDGET_MAX_AGE.activity },
  );
});
