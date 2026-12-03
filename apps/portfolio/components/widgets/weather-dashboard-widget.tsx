"use client";

import {
  FloatingWidget,
  useHasMounted,
  useMediaQuery,
  WeatherDashboard,
  type WeatherKind,
} from "@httpjpg/ui";
import { lazy, useState } from "react";

import { useDockItem } from "@/components/providers/dock-provider";
import type { WeatherForecastDay } from "@/lib/integrations/weather";
import { useWidgetData } from "@/lib/use-widget-data";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

import { MinimizeBadge } from "./minimize-badge";

interface WeatherForecast {
  place: string;
  temperature: number;
  kind: WeatherKind;
  condition: string;
  isDay: boolean;
  high?: number;
  low?: number;
  days: WeatherForecastDay[];
}

const WeatherMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.WeatherMiniature,
  })),
);

const FLOATING_QUERY = "(min-width: 64rem)";
const POLL_MS = 15 * 60 * 1000;
const minimizedFlag = createVisitFlag("httpjpg:weather-minimized", true);

export function WeatherDashboardWidget() {
  const mounted = useHasMounted();
  const minimized = useVisitFlag(minimizedFlag);
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const { data, loaded } = useWidgetData<WeatherForecast>("/api/weather/forecast", {
    enabled: mounted && floating,
    pollMs: POLL_MS,
  });
  const night = data ? !data.isDay : false;
  const dock = useDockItem({
    id: "weather",
    label: "weather",
    openLabel: "Open the weather again",
    tile: <WeatherMiniature temperature={data?.temperature} kind={data?.kind} night={night} />,
    minimized,
    enabled: mounted && floating,
    getWindow: () => document.querySelector<HTMLElement>("[data-weather-window]"),
    getFocusTarget: () =>
      document.querySelector<HTMLElement>("[data-weather-window] [data-minimize-badge]"),
    setMinimized: minimizedFlag.write,
  });
  const [forecastOpen, setForecastOpen] = useState(true);

  if (!mounted) {
    return null;
  }

  return (
    <FloatingWidget
      data-weather-window=""
      data-dock-window=""
      data-minimized={dock.hidden || undefined}
      aria-hidden={dock.hidden || undefined}
      inert={dock.hidden || undefined}
      floatingQuery={FLOATING_QUERY}
      css={{
        position: "fixed",
        top: "6rem",
        left: "calc(50% - 8rem)",
        zIndex: "widget",
        display: "none",
        w: "16rem",
        userSelect: "none",
        lg: { display: "block" },
        "&[data-minimized]": { visibility: "hidden" },
      }}
    >
      <WeatherDashboard
        place={data?.place}
        temperature={data?.temperature}
        kind={data?.kind}
        condition={data?.condition}
        night={night}
        high={data?.high}
        low={data?.low}
        days={(data?.days ?? []).map((day) => ({
          label: WEEKDAY.format(new Date(`${day.date}T12:00:00Z`)),
          kind: day.kind,
          high: day.high,
          low: day.low,
        }))}
        forecastOpen={forecastOpen}
        onForecastToggle={() => setForecastOpen((open) => !open)}
        loading={!loaded}
        credit={CREDIT}
      />
      {floating && dock.minimize && (
        <MinimizeBadge label="Minimize the weather" onMinimize={dock.minimize} />
      )}
    </FloatingWidget>
  );
}

const WEEKDAY = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" });

const CREDIT = { href: "https://open-meteo.com/", label: "Weather data by Open-Meteo" };
