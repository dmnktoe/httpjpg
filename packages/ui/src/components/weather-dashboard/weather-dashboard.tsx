import { useId } from "react";
import { css } from "styled-system/css";

import { Box } from "../box/box";
import { type WeatherKind, WeatherGlyph } from "../weather-glyph/weather-glyph";

export interface WeatherDashboardDay {
  label: string;
  kind: WeatherKind;
  high: number;
  low: number;
}

export interface WeatherDashboardCredit {
  href: string;
  label: string;
}

export interface WeatherDashboardProps {
  place?: string;
  temperature?: number;
  kind?: WeatherKind;
  condition?: string;
  night?: boolean;
  high?: number;
  low?: number;
  days?: WeatherDashboardDay[];
  forecastOpen: boolean;
  onForecastToggle: () => void;
  loading?: boolean;
  credit?: WeatherDashboardCredit;
}

export function WeatherDashboard({
  place,
  temperature,
  kind,
  condition,
  night = false,
  high,
  low,
  days = [],
  forecastOpen,
  onForecastToggle,
  loading = false,
  credit,
}: WeatherDashboardProps) {
  const forecastId = `${useId().replace(/[^\w-]/g, "")}-forecast`;
  const hasNow = temperature !== undefined;
  const label = hasNow
    ? [place, degrees(temperature), condition].filter(Boolean).join(", ")
    : (place ?? "Weather");

  return (
    <Box
      data-weather-dashboard=""
      css={{
        position: "relative",
        w: "16rem",
        pt: "1.75rem",
        color: "#ffffff",
        fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
      }}
    >
      {kind && <WeatherGlyph kind={kind} night={night} className={ICON_CLASS} />}
      <div
        data-weather-dashboard-panel=""
        data-sky={night ? "night" : "day"}
        className={PANEL_CLASS}
      >
        <div className={NOW_CLASS}>
          <button
            type="button"
            aria-label={label}
            aria-expanded={forecastOpen}
            aria-controls={forecastId}
            onClick={onForecastToggle}
            data-empty={hasNow ? undefined : ""}
            className={NOW_BUTTON_CLASS}
          >
            {hasNow ? (
              <>
                <span data-weather-dashboard-temperature="" className={TEMPERATURE_CLASS}>
                  {degrees(temperature)}
                </span>
                {place && <span className={PLACE_CLASS}>{place}</span>}
                {high !== undefined && low !== undefined && (
                  <span className={RANGE_CLASS}>
                    H {degrees(high)} &nbsp;L {degrees(low)}
                  </span>
                )}
              </>
            ) : (
              <>
                {place && <span className={PLACE_CLASS}>{place}</span>}
                <span className={RANGE_CLASS}>
                  {loading ? "Checking the sky…" : "No weather right now."}
                </span>
              </>
            )}
          </button>
          {credit && (
            <a
              href={credit.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={credit.label}
              title={credit.label}
              className={INFO_CLASS}
            >
              i
            </a>
          )}
        </div>
        <ol id={forecastId} hidden={!forecastOpen || days.length === 0} className={DAYS_CLASS}>
          {days.map((day) => (
            <li key={day.label} data-weather-dashboard-day="" className={DAY_CLASS}>
              <span className={DAY_LABEL_CLASS}>{day.label}</span>
              <WeatherGlyph kind={day.kind} className={DAY_GLYPH_CLASS} />
              <span className={HIGH_CLASS}>{degrees(day.high)}</span>
              <span className={LOW_CLASS}>{degrees(day.low)}</span>
            </li>
          ))}
        </ol>
      </div>
    </Box>
  );
}

function degrees(value: number): string {
  return `${Math.round(value)}°`.replace("-", "\u2212");
}

const ICON_CLASS = css({
  position: "absolute",
  top: "0",
  left: "-0.375rem",
  zIndex: "2",
  w: "5.75rem",
  h: "5.75rem",
  filter: "drop-shadow(0 0.25rem 0.375rem rgba(0, 0, 0, 0.3))",
  pointerEvents: "none",
});

const PANEL_CLASS = css({
  position: "relative",
  bg: "radial-gradient(ellipse 45% 30% at 82% 88%, rgba(255, 255, 255, 0.35), transparent 70%), radial-gradient(ellipse 35% 22% at 18% 96%, rgba(255, 255, 255, 0.25), transparent 70%), linear-gradient(to bottom, #3a8ce0 0%, #6aaeed 55%, #a6d2f6 100%)",
  border: "1px solid rgba(0, 0, 0, 0.6)",
  borderRadius: "1rem",
  boxShadow:
    "0 0.75rem 1.5rem rgba(0, 0, 0, 0.45), 0 0.125rem 0.375rem rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.5)",
  overflow: "hidden",
  _before: {
    position: "absolute",
    top: "0",
    right: "0",
    left: "0",
    content: '""',
    h: "3.25rem",
    bg: "linear-gradient(to bottom, rgba(255, 255, 255, 0.45), rgba(255, 255, 255, 0.06))",
    borderRadius: "0 0 60% 60% / 0 0 1.25rem 1.25rem",
    pointerEvents: "none",
  },
  "&[data-sky=night]": {
    bg: "radial-gradient(1px 1px at 38% 10%, #ffffff, transparent), radial-gradient(1px 1px at 47% 27%, rgba(255, 255, 255, 0.8), transparent), radial-gradient(1.5px 1.5px at 55% 8%, #ffffff, transparent), radial-gradient(1px 1px at 41% 45%, rgba(255, 255, 255, 0.7), transparent), radial-gradient(1px 1px at 9% 47%, rgba(255, 255, 255, 0.8), transparent), radial-gradient(1.5px 1.5px at 27% 40%, #ffffff, transparent), radial-gradient(1px 1px at 52% 50%, rgba(255, 255, 255, 0.6), transparent), linear-gradient(to bottom, #0c1137 0%, #252b69 60%, #46407f 100%)",
  },
});

const NOW_CLASS = css({
  position: "relative",
  zIndex: "1",
});

const NOW_BUTTON_CLASS = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-end",
  w: "full",
  minH: "5.25rem",
  pt: "0.375rem",
  pr: "1.75rem",
  pb: "0.5rem",
  pl: "5.75rem",
  color: "inherit",
  fontFamily: "inherit",
  textAlign: "right",
  bg: "transparent",
  border: "none",
  cursor: "pointer",
  _focusVisible: { outline: "2px solid rgba(255, 255, 255, 0.85)", outlineOffset: "-0.25rem" },
  "&[data-empty]": {
    justifyContent: "center",
    alignItems: "flex-start",
    pl: "1rem",
    textAlign: "left",
  },
});

const TEMPERATURE_CLASS = css({
  fontSize: "2.5rem",
  fontWeight: "bold",
  lineHeight: "1",
  letterSpacing: "-0.03em",
  textShadow: "0 1px 2px rgba(0, 0, 0, 0.45)",
});

const PLACE_CLASS = css({
  maxW: "full",
  mt: "0.125rem",
  fontSize: "0.8125rem",
  fontWeight: "bold",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textShadow: "0 1px 1px rgba(0, 0, 0, 0.5)",
});

const RANGE_CLASS = css({
  opacity: 0.9,
  fontSize: "0.625rem",
  fontVariantNumeric: "tabular-nums",
  textShadow: "0 1px 1px rgba(0, 0, 0, 0.5)",
});

const INFO_CLASS = css({
  position: "absolute",
  right: "0.5rem",
  bottom: "0.5rem",
  display: "grid",
  placeItems: "center",
  w: "0.875rem",
  h: "0.875rem",
  color: "#ffffff",
  opacity: 0,
  fontFamily: "Georgia, serif",
  fontSize: "0.5625rem",
  fontWeight: "bold",
  fontStyle: "italic",
  lineHeight: "1",
  textDecoration: "none",
  bg: "rgba(0, 0, 0, 0.35)",
  border: "1px solid rgba(255, 255, 255, 0.7)",
  borderRadius: "full",
  transition: "opacity 0.2s ease",
  "[data-weather-dashboard]:hover &, [data-weather-dashboard]:focus-within &": { opacity: 1 },
  _focusVisible: { outline: "2px solid #ffffff", outlineOffset: "1px" },
  "@media (hover: none)": { opacity: 1 },
});

const DAYS_CLASS = css({
  position: "relative",
  zIndex: "1",
  display: "grid",
  gridTemplateColumns: "repeat(6, 1fr)",
  m: "0",
  px: "0.25rem",
  pt: "0.375rem",
  pb: "0.5rem",
  bg: "linear-gradient(to bottom, rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.48))",
  borderTop: "1px solid rgba(255, 255, 255, 0.28)",
  boxShadow: "inset 0 1px 0 rgba(0, 0, 0, 0.3)",
  listStyle: "none",
  _hidden: { display: "none" },
});

const DAY_CLASS = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "0.0625rem",
  textShadow: "0 1px 1px rgba(0, 0, 0, 0.5)",
});

const DAY_LABEL_CLASS = css({
  opacity: 0.9,
  fontSize: "0.5rem",
  fontWeight: "bold",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
});

const DAY_GLYPH_CLASS = css({
  w: "1.625rem",
  h: "1.625rem",
});

const HIGH_CLASS = css({
  fontSize: "0.6875rem",
  fontWeight: "bold",
  fontVariantNumeric: "tabular-nums",
});

const LOW_CLASS = css({ opacity: 0.6, fontSize: "0.625rem", fontVariantNumeric: "tabular-nums" });
