import type { BuddyStatus } from "@httpjpg/ui";
import { useId } from "react";
import { css } from "styled-system/css";

export interface BuddyMiniatureProps {
  status: BuddyStatus;
}

export function BuddyMiniature({ status }: BuddyMiniatureProps) {
  const id = useId();
  const bubble = `${id}-bubble`;
  const gem = `${id}-gem`;
  const [light, body, rim] = GEM_COLORS[status];

  return (
    <span data-buddy-miniature="" data-status={status} className={FRAME_CLASS}>
      <style>{PULSE_CSS}</style>
      <svg viewBox="0 0 40 40" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <linearGradient id={bubble} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f2f8ff" />
            <stop offset="0.55" stopColor="#a9cdf5" />
            <stop offset="1" stopColor="#4f8fdc" />
          </linearGradient>
          <radialGradient id={gem} cx="0.5" cy="0.3" r="0.75">
            <stop offset="0" stopColor={light} />
            <stop offset="0.45" stopColor={body} />
            <stop offset="1" stopColor={rim} />
          </radialGradient>
        </defs>
        <path
          d="M20 5c10.5 0 17 6 17 13.5S30.5 32 20 32c-2.3 0-4.4-.3-6.3-.9L7 35.5l1.8-6.9C5 26 3 22.5 3 18.5 3 11 9.5 5 20 5z"
          fill={`url(#${bubble})`}
          stroke="#2f6fbf"
          strokeWidth="1"
        />
        <ellipse cx="20" cy="11" rx="12" ry="4.5" fill="#ffffff" opacity="0.55" />
        <circle data-buddy-ring="" cx="20" cy="18.5" r="5.5" fill={body} />
        <circle
          cx="20"
          cy="18.5"
          r="5"
          fill={`url(#${gem})`}
          stroke="rgba(0, 0, 0, 0.35)"
          strokeWidth="0.5"
        />
        <ellipse cx="20" cy="16.6" rx="3" ry="1.5" fill="#ffffff" opacity="0.7" />
      </svg>
    </span>
  );
}

const GEM_COLORS: Record<BuddyStatus, readonly [string, string, string]> = {
  online: ["#c8f5c0", "#3fc94f", "#1f8a2c"],
  idle: ["#fff1b8", "#f5b700", "#a87500"],
  dnd: ["#ffc2bd", "#e8453c", "#9c1f18"],
  offline: ["#f1f2f3", "#b9bec4", "#7d838a"],
};

const PULSE_CSS = `
  @keyframes buddy-pulse {
    0% { opacity: 0.6; transform: scale(1); }
    100% { opacity: 0; transform: scale(2); }
  }
  [data-buddy-ring] { opacity: 0; transform-box: fill-box; transform-origin: center; }
  [data-buddy-miniature][data-status="online"] [data-buddy-ring] {
    animation: buddy-pulse 1.8s ease-out infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    [data-buddy-miniature] [data-buddy-ring] { animation: none; }
  }
`;

const FRAME_CLASS = css({
  display: "flex",
  justifyContent: "center",
  alignItems: "flex-end",
  w: "full",
  h: "full",
});

const ICON_CLASS = css({
  display: "block",
  w: "full",
  h: "full",
  filter: "drop-shadow(0 0.125rem 0.1875rem rgba(0, 0, 0, 0.3))",
  overflow: "visible",
});
