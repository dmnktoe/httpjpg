import {
  WeatherDashboard,
  type WeatherDashboardDay,
  WeatherGlyph,
  type WeatherKind,
} from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";
import { type ReactNode, useState } from "react";

/**
 * The weather as a Snow Leopard Dashboard widget, an object of its own: the sky
 * now in a glossy panel, blue by day and starry by night, the glyph standing
 * over its corner, and six days ahead in the dark strip below. A click on the
 * panel folds the strip away, as the Dashboard's did; the "i" credits the data.
 */
const meta = {
  title: "Widgets/WeatherDashboard",
  component: WeatherDashboard,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof WeatherDashboard>;

export default meta;

const DAYS: WeatherDashboardDay[] = [
  { label: "Fri", kind: "rain", high: 8, low: 3 },
  { label: "Sat", kind: "cloudy", high: 6, low: 1 },
  { label: "Sun", kind: "snow", high: 1, low: -4 },
  { label: "Mon", kind: "clear", high: 4, low: -2 },
  { label: "Tue", kind: "fog", high: 5, low: 0 },
  { label: "Wed", kind: "storm", high: 7, low: 2 },
];

const CREDIT = { href: "https://open-meteo.com/", label: "Weather data by Open-Meteo" };

const KINDS: WeatherKind[] = [
  "clear",
  "partly",
  "cloudy",
  "fog",
  "drizzle",
  "rain",
  "snow",
  "storm",
];

function Dashboard({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        padding: "32px 40px 40px",
        background: "radial-gradient(circle at 50% 35%, #6b7280, #2f3540)",
      }}
    >
      {children}
    </div>
  );
}

function Weather(props: {
  night?: boolean;
  kind?: WeatherKind;
  temperature?: number;
  condition?: string;
  high?: number;
  low?: number;
  loading?: boolean;
}) {
  const [forecastOpen, setForecastOpen] = useState(true);
  return (
    <WeatherDashboard
      place="Kassel"
      temperature={props.temperature}
      kind={props.kind}
      condition={props.condition ?? "partly cloudy"}
      night={props.night}
      high={props.high ?? 9}
      low={props.low ?? 2}
      days={props.temperature === undefined ? [] : DAYS}
      forecastOpen={forecastOpen}
      onForecastToggle={() => setForecastOpen((open) => !open)}
      loading={props.loading}
      credit={CREDIT}
    />
  );
}

export const ByDay: StoryObj = {
  render: () => (
    <Dashboard>
      <Weather kind="partly" temperature={7.4} />
    </Dashboard>
  ),
};

export const AtNight: StoryObj = {
  render: () => (
    <Dashboard>
      <Weather kind="clear" condition="clear" temperature={-1.6} high={4} low={-3} night />
    </Dashboard>
  ),
};

export const CheckingTheSky: StoryObj = {
  render: () => (
    <Dashboard>
      <Weather loading />
    </Dashboard>
  ),
};

export const EverySky: StoryObj = {
  render: () => (
    <Dashboard>
      {[false, true].map((night) => (
        <div key={String(night)} style={{ display: "flex", gap: 12, marginBottom: 12 }}>
          {KINDS.map((kind) => (
            <WeatherGlyph key={kind} kind={kind} night={night} className="glyph" />
          ))}
        </div>
      ))}
      <style>{".glyph { width: 56px; height: 56px; }"}</style>
    </Dashboard>
  ),
};
