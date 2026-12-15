import { css } from "styled-system/css";

import { Box } from "../box/box";

export type ActivityColor = "green" | "red";

export interface ActivityPoint {
  label: string;
  value: number;
}

export interface ActivitySeries {
  title: string;
  color: ActivityColor;
  points: ActivityPoint[];
}

export interface ActivityStat {
  label: string;
  value: string;
  color?: ActivityColor;
}

export interface ActivityMonitorProps {
  series: ActivitySeries[];
  stats: ActivityStat[];
  loading?: boolean;
}

export function ActivityMonitor({ series, stats, loading = false }: ActivityMonitorProps) {
  return (
    <Box
      data-activity-monitor=""
      data-loading={loading || undefined}
      css={{
        display: "grid",
        gridTemplateColumns: "8.5rem 1fr",
        gap: "0.5rem",
        p: "0.5rem",
        color: "#1a1a1a",
        bg: "linear-gradient(to bottom, #ececec, #dcdcdc)",
        "&[data-loading]": { opacity: 0.6 },
      }}
    >
      <dl className={STATS_CLASS}>
        {stats.map((stat, index) => (
          <div key={`${index}:${stat.label}`} className={STAT_CLASS}>
            <dt>
              {stat.color && <span data-color={stat.color} className={SWATCH_CLASS} />}
              {stat.label}
            </dt>
            <dd>{stat.value}</dd>
          </div>
        ))}
      </dl>
      <Box css={{ display: "flex", flexDirection: "column", gap: "0.375rem", minW: "0" }}>
        {series.map((entry) => (
          <figure key={entry.title} data-activity-series={entry.color} className={FIGURE_CLASS}>
            <figcaption className={CAPTION_CLASS}>{entry.title}</figcaption>
            <Graph series={entry} />
            <span aria-hidden="true" className={AXIS_CLASS}>
              <span>{entry.points[0]?.label}</span>
              <span>{entry.points[entry.points.length - 1]?.label}</span>
            </span>
          </figure>
        ))}
      </Box>
    </Box>
  );
}

function Graph({ series }: { series: ActivitySeries }) {
  const max = Math.max(1, ...series.points.map((point) => point.value));
  const width = series.points.length * 10;
  return (
    <svg
      viewBox={`0 0 ${width} 60`}
      preserveAspectRatio="none"
      role="img"
      aria-label={`${series.title}: ${series.points.map((point) => `${point.label} ${point.value}`).join(", ")}`}
      className={GRAPH_CLASS}
    >
      {[15, 30, 45].map((y) => (
        <line key={y} x1="0" x2={width} y1={y} y2={y} stroke="#0b3d0b" strokeWidth="0.6" />
      ))}
      {series.points.map((point, index) => {
        const height = (point.value / max) * 56;
        return (
          <rect
            key={point.label}
            x={index * 10 + 1.5}
            y={60 - height}
            width="7"
            height={height}
            fill={series.color === "green" ? "url(#activity-green)" : "url(#activity-red)"}
          />
        );
      })}
      <defs>
        <linearGradient id="activity-green" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7dff6b" />
          <stop offset="1" stopColor="#1a9e12" />
        </linearGradient>
        <linearGradient id="activity-red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff7a6b" />
          <stop offset="1" stopColor="#b3170c" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const STATS_CLASS = css({
  display: "flex",
  flexDirection: "column",
  gap: "0.25rem",
  m: "0",
  p: "0.375rem",
  fontSize: "0.625rem",
  bg: "#ffffff",
  border: "1px solid #a9a9a9",
  borderRadius: "0.1875rem",
  boxShadow: "inset 0 1px 2px rgba(0, 0, 0, 0.15)",
});

const STAT_CLASS = css({
  display: "flex",
  justifyContent: "space-between",
  gap: "0.375rem",
  "& dt": { display: "flex", alignItems: "center", gap: "0.25rem", color: "#4a4a4a" },
  "& dd": { m: "0", fontWeight: "bold", textAlign: "right" },
});

const SWATCH_CLASS = css({
  display: "inline-block",
  w: "0.5rem",
  h: "0.5rem",
  bg: "#1a9e12",
  border: "1px solid rgba(0, 0, 0, 0.4)",
  "&[data-color=red]": { bg: "#b3170c" },
});

const FIGURE_CLASS = css({ display: "flex", flexDirection: "column", gap: "0.125rem", m: "0" });

const CAPTION_CLASS = css({ color: "#4a4a4a", fontSize: "0.5625rem", fontWeight: "bold" });

const GRAPH_CLASS = css({
  display: "block",
  w: "full",
  h: "3.25rem",
  bg: "#000000",
  border: "1px solid #3a3a3a",
  boxShadow: "inset 0 0 0.375rem rgba(0, 0, 0, 0.8)",
});

const AXIS_CLASS = css({
  display: "flex",
  justifyContent: "space-between",
  color: "#6b6b6b",
  fontSize: "0.5rem",
});
