import { css } from "styled-system/css";

export interface ActivityMiniatureProps {
  values: number[];
}

export function ActivityMiniature({ values }: ActivityMiniatureProps) {
  const shown = values.slice(-8);
  const max = Math.max(1, ...shown);
  return (
    <span data-activity-miniature="" className={FRAME_CLASS}>
      <span className={CASE_CLASS}>
        <span data-dock-target="" className={SCREEN_CLASS}>
          <svg
            viewBox="0 0 80 50"
            preserveAspectRatio="none"
            aria-hidden="true"
            className={GRAPH_CLASS}
          >
            {[12.5, 25, 37.5].map((y) => (
              <line key={y} x1="0" x2="80" y1={y} y2={y} stroke="#0b3d0b" strokeWidth="1" />
            ))}
            {shown.length === 0 && (
              <line x1="0" x2="80" y1="48" y2="48" stroke="#2bd41c" strokeWidth="2" />
            )}
            {shown.map((value, index) => {
              const height = Math.max(2, (value / max) * 46);
              return (
                <rect
                  key={index}
                  data-newest={index === shown.length - 1 || undefined}
                  x={index * 10 + 1}
                  y={50 - height}
                  width="8"
                  height={height}
                  fill="#2bd41c"
                />
              );
            })}
          </svg>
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

const CASE_CLASS = css({
  display: "block",
  w: "2.25rem",
  h: "2.125rem",
  p: "0.1875rem",
  bg: "linear-gradient(to bottom, #fafafa, #c9cdd2 55%, #9aa1a9)",
  border: "1px solid #6f7780",
  borderRadius: "0.4375rem",
  boxShadow: "inset 0 1px 0 #ffffff, 0 0.125rem 0.1875rem rgba(0, 0, 0, 0.35)",
});

const SCREEN_CLASS = css({
  display: "block",
  h: "full",
  bg: "#000000",
  borderRadius: "0.25rem",
  boxShadow: "inset 0 0 0 1px rgba(0, 0, 0, 0.7)",
  overflow: "hidden",
});

const GRAPH_CLASS = css({
  display: "block",
  w: "full",
  h: "full",
  "& [data-newest]": {
    animation: "asciiPulse 2.4s ease-in-out infinite",
    _motionReduce: { animation: "none" },
  },
});
