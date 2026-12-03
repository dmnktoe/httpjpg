import { type WeatherKind, WeatherGlyph } from "@httpjpg/ui";
import { css } from "styled-system/css";

export interface WeatherMiniatureProps {
  temperature?: number;
  kind?: WeatherKind;
  night?: boolean;
}

export function WeatherMiniature({ temperature, kind, night = false }: WeatherMiniatureProps) {
  return (
    <span data-weather-miniature="" className={FRAME_CLASS}>
      <span data-dock-target="" data-sky={night ? "night" : "day"} className={TILE_CLASS}>
        {kind && <WeatherGlyph kind={kind} night={night} className={GLYPH_CLASS} />}
        <span data-weather-miniature-temperature="" className={TEMPERATURE_CLASS}>
          {temperature === undefined ? "--" : `${Math.round(temperature)}`.replace("-", "\u2212")}°
        </span>
      </span>
    </span>
  );
}

const FRAME_CLASS = css({
  display: "flex",
  justifyContent: "center",
  alignItems: "flex-end",
  w: "full",
  h: "full",
});

const TILE_CLASS = css({
  position: "relative",
  display: "block",
  w: "2.25rem",
  h: "2.25rem",
  bg: "linear-gradient(to bottom, #3a8ce0, #6aaeed 55%, #a6d2f6)",
  border: "1px solid rgba(0, 0, 0, 0.55)",
  borderRadius: "0.5rem",
  boxShadow: "0 0.125rem 0.25rem rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.5)",
  overflow: "hidden",
  _before: {
    position: "absolute",
    top: "0",
    right: "0",
    left: "0",
    content: '""',
    h: "45%",
    bg: "linear-gradient(to bottom, rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0.08))",
    borderRadius: "0 0 50% 50% / 0 0 0.375rem 0.375rem",
  },
  "&[data-sky=night]": {
    bg: "radial-gradient(1px 1px at 70% 20%, #ffffff, transparent), radial-gradient(1px 1px at 88% 48%, rgba(255, 255, 255, 0.8), transparent), linear-gradient(to bottom, #0c1137, #252b69 60%, #46407f)",
  },
});

const GLYPH_CLASS = css({
  position: "absolute",
  top: "0.0625rem",
  left: "0.0625rem",
  w: "1.375rem",
  h: "1.375rem",
});

const TEMPERATURE_CLASS = css({
  position: "absolute",
  right: "0.1875rem",
  bottom: "0.0625rem",
  color: "#ffffff",
  fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
  fontSize: "0.875rem",
  fontWeight: "bold",
  lineHeight: "1",
  letterSpacing: "-0.04em",
  textShadow: "0 1px 1px rgba(0, 0, 0, 0.5)",
});
