import { env } from "@httpjpg/env";

import { weatherEmoji } from "@/lib/integrations/weather";
import { readWeatherForecast, WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
import { widgetPayload, widgetRoute, widgetUpstreamError } from "@/lib/widget-route";

export const GET = widgetRoute({ route: "weather", label: "weather" }, async ({ isDraft }) => {
  const result = await readWeatherForecast(env.WEATHER_LATITUDE, env.WEATHER_LONGITUDE);
  if (!result.ok) {
    return widgetUpstreamError("Weather", result);
  }

  return widgetPayload(
    {
      temperature: result.temperature,
      code: result.code,
      emoji: weatherEmoji(result.code, result.isDay),
      condition: result.condition,
      isDay: result.isDay,
    },
    { isDraft, maxAge: WIDGET_MAX_AGE.weather },
  );
});
