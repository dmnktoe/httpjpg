import { type ReactNode, useId } from "react";
import { css } from "styled-system/css";

import { Box } from "../box/box";

export interface SystemWindowLightAction {
  label: string;
  onClick: () => void;
  pressed?: boolean;
}

export interface SystemWindowLightsProps {
  close?: SystemWindowLightAction;
  minimize?: SystemWindowLightAction;
  zoom?: SystemWindowLightAction;
}

export function SystemWindowLights(actions: SystemWindowLightsProps) {
  return (
    <Box as="span" css={{ display: "flex", gap: "0.3125rem" }}>
      {TRAFFIC_LIGHTS.map((light) => (
        <WindowButton key={light.kind} action={actions[light.kind]}>
          <TrafficLight light={light} />
        </WindowButton>
      ))}
    </Box>
  );
}

interface WindowButtonProps {
  action: SystemWindowLightAction | undefined;
  children: ReactNode;
}

function WindowButton({ action, children }: WindowButtonProps) {
  if (!action) {
    return (
      <Box as="span" aria-hidden="true" css={{ display: "block" }}>
        {children}
      </Box>
    );
  }
  return (
    <Box
      as="button"
      type="button"
      aria-label={action.label}
      aria-pressed={action.pressed}
      onClick={action.onClick}
      css={{
        display: "block",
        p: "0",
        lineHeight: "0",
        bg: "transparent",
        border: "none",
        borderRadius: "full",
        cursor: "inherit",
        "&:active": { filter: "brightness(0.8)" },
        "&:focus-visible": { outline: "2px solid #5b9dd9", outlineOffset: "1px" },
      }}
    >
      {children}
    </Box>
  );
}

interface TrafficLightProps {
  light: TrafficLightStyle;
}

function TrafficLight({ light }: TrafficLightProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const rim = `${id}-rim`;
  const body = `${id}-body`;
  const shine = `${id}-shine`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 17"
      data-traffic-light={light.kind}
      style={{ display: "block", width: "0.75rem", height: "0.796875rem" }}
    >
      <defs>
        <linearGradient id={rim} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={light.rim[0]} />
          <stop offset="1" stopColor={light.rim[1]} />
        </linearGradient>
        <radialGradient id={body} cx="0.5" cy="0.82" r="0.7" fx="0.5" fy="0.95">
          <stop offset="0" stopColor={light.body[0]} />
          <stop offset="0.5" stopColor={light.body[1]} />
          <stop offset="1" stopColor={light.body[2]} />
        </radialGradient>
        <linearGradient id={shine} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <circle cx="8" cy="8.75" r="7.5" fill="#ffffff" fillOpacity="0.6" />
      <circle cx="8" cy="8" r="7.5" fill={`url(#${rim})`} />
      <circle cx="8" cy="8" r="6.6" fill={`url(#${body})`} />
      <ellipse cx="8" cy="4.55" rx="4.5" ry="2.85" fill={`url(#${shine})`} />
      <path
        d={light.glyph}
        data-window-glyph=""
        className={GLYPH_CLASS}
        stroke={light.ink}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface TrafficLightStyle {
  kind: "close" | "minimize" | "zoom";
  rim: readonly [string, string];
  body: readonly [string, string, string];
  ink: string;
  glyph: string;
}

const GLYPH_CLASS = css({ opacity: 0, transition: "opacity 0.15s" });

const TRAFFIC_LIGHTS: readonly TrafficLightStyle[] = [
  {
    kind: "close",
    rim: ["#62100b", "#b8362d"],
    body: ["#ffab9c", "#e8483c", "#a8170f"],
    ink: "#4d0500",
    glyph: "M5.6 5.6 10.4 10.4M10.4 5.6 5.6 10.4",
  },
  {
    kind: "minimize",
    rim: ["#6e4700", "#c8921c"],
    body: ["#ffe9a0", "#f4b324", "#b57904"],
    ink: "#6b4100",
    glyph: "M4.9 8h6.2",
  },
  {
    kind: "zoom",
    rim: ["#124d0c", "#3f9d34"],
    body: ["#c3f7ac", "#45c238", "#1d7a14"],
    ink: "#0d4a07",
    glyph: "M8 4.9v6.2M4.9 8h6.2",
  },
];
