import { env } from "@httpjpg/env";

import { readWeatherForecast, WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
import { getWidgetConfig } from "@/lib/queries/widgets";
import {
  widgetNotConfigured,
  widgetPayload,
  widgetRoute,
  widgetUpstreamError,
} from "@/lib/widget-route";

export const GET = widgetRoute(
  { route: "weather-forecast", label: "weather forecast" },
  async ({ isDraft }) => {
    const { weatherDashboardEnabled } = await getWidgetConfig();
    if (!weatherDashboardEnabled) {
      return widgetNotConfigured("Weather dashboard", "weather_dashboard_enabled");
    }

    const result = await readWeatherForecast(env.WEATHER_LATITUDE, env.WEATHER_LONGITUDE);
    if (!result.ok) {
      return widgetUpstreamError("Weather", result);
    }

    return widgetPayload(
      {
        place: env.WEATHER_PLACE,
        temperature: result.temperature,
        kind: result.kind,
        condition: result.condition,
        isDay: result.isDay,
        high: result.high,
        low: result.low,
        days: result.days,
      },
      { isDraft, maxAge: WIDGET_MAX_AGE.weather },
    );
  },
);
