import type { CSSProperties } from "react";
import { css } from "styled-system/css";

import { Box } from "../box/box";

export type JukeboxRange = "week" | "month" | "allTime";

export type JukeboxKind = "artists" | "releases" | "recordings";

export interface JukeboxEntry {
  name: string;
  artist?: string | null;
  count: number;
  href?: string | null;
}

export interface JukeboxActivityPoint {
  label: string;
  count: number;
}

export interface JukeboxChart {
  artists: JukeboxEntry[];
  releases: JukeboxEntry[];
  recordings: JukeboxEntry[];
  activity: JukeboxActivityPoint[];
  cover?: string | null;
}

export interface JukeboxProps {
  charts: Record<JukeboxRange, JukeboxChart> | null;
  range: JukeboxRange;
  kind: JukeboxKind;
  onRangeChange: (range: JukeboxRange) => void;
  onKindChange: (kind: JukeboxKind) => void;
  profileHref?: string | null;
  loading?: boolean;
}

export function Jukebox({
  charts,
  range,
  kind,
  onRangeChange,
  onKindChange,
  profileHref,
  loading = false,
}: JukeboxProps) {
  const chart = charts?.[range] ?? null;
  const entries = chart?.[kind] ?? [];
  const first = entries[0];
  const activity = chart?.activity ?? [];
  const peak = activity.reduce((top, point) => (point.count > top.count ? point : top), NO_POINT);
  const code = `${RANGES.find((key) => key.value === range)?.cap}${KINDS.find((key) => key.value === kind)?.cap}`;

  return (
    <Box
      data-jukebox=""
      data-loading={loading || undefined}
      css={{
        position: "relative",
        p: "0.5rem 0.5rem 0.625rem",
        color: "#2a1608",
        fontFamily: CABINET_FONT,
        fontSize: "0.6875rem",
        lineHeight: "1.2",
        bg: "repeating-linear-gradient(92deg, rgba(0, 0, 0, 0.09) 0 1px, transparent 1px 0.4375rem), linear-gradient(to right, #2e1507 0%, #6d3a17 14%, #8a4f22 50%, #6d3a17 86%, #2e1507 100%)",
        border: "1px solid #1c0c03",
        borderRadius: "9.5rem 9.5rem 0.875rem 0.875rem / 6rem 6rem 0.875rem 0.875rem",
        boxShadow:
          "inset 0 1px 0 rgba(255, 214, 160, 0.55), inset 0 0 0 1px rgba(255, 190, 120, 0.12), inset 0 -0.375rem 0.75rem rgba(0, 0, 0, 0.35), 0 1rem 2.25rem rgba(0, 0, 0, 0.5)",
      }}
    >
      <div data-jukebox-arch="" className={ARCH_CLASS}>
        <span aria-hidden="true" data-jukebox-tubes="" className={TUBES_CLASS} />
        <div className={PANEL_CLASS}>
          <div data-jukebox-glass="" className={GLASS_CLASS}>
            <span aria-hidden="true" data-jukebox-code="" className={CODE_CLASS}>
              <small>selection</small>
              {code}
            </span>
            <span aria-hidden="true" data-jukebox-record="" className={RECORD_CLASS}>
              {chart?.cover ? (
                <img src={chart.cover} alt="" className={LABEL_CLASS} />
              ) : (
                <span className={LABEL_CLASS} />
              )}
            </span>
            <span aria-hidden="true" className={ARM_CLASS} />
            <span aria-hidden="true" className={SHEEN_CLASS} />
            <p data-jukebox-marquee="" className={MARQUEE_CLASS}>
              {first ? (
                <>
                  <span className={NUMBER_ONE_CLASS}>No. 1</span>
                  <span className={MARQUEE_TEXT_CLASS}>
                    <b>{first.name}</b>
                    <span>{subline(first)}</span>
                  </span>
                </>
              ) : (
                <span data-jukebox-notice="" className={MARQUEE_TEXT_CLASS}>
                  <b>{loading ? "Warming up the tubes…" : "No plays counted yet."}</b>
                </span>
              )}
            </p>
          </div>

          <div className={KEYBOARD_CLASS}>
            <fieldset aria-label="Range" className={KEYS_CLASS}>
              {RANGES.map((key) => (
                <button
                  key={key.value}
                  type="button"
                  aria-pressed={key.value === range}
                  disabled={!hasPlays(charts?.[key.value])}
                  onClick={() => onRangeChange(key.value)}
                  className={KEY_CLASS}
                >
                  <span aria-hidden="true">{key.cap}</span>
                  {key.label}
                </button>
              ))}
            </fieldset>
            <fieldset aria-label="Chart" className={KEYS_CLASS}>
              {KINDS.map((key) => (
                <button
                  key={key.value}
                  type="button"
                  aria-pressed={key.value === kind}
                  onClick={() => onKindChange(key.value)}
                  className={KEY_CLASS}
                >
                  <span aria-hidden="true">{key.cap}</span>
                  {key.label}
                </button>
              ))}
            </fieldset>
          </div>

          <ol data-jukebox-strips="" aria-label={stripsLabel(range, kind)} className={STRIPS_CLASS}>
            {entries.map((entry, position) => (
              <li key={`${position}:${entry.name}`} className={STRIP_ITEM_CLASS}>
                <Strip entry={entry} rank={position + 1} />
              </li>
            ))}
            {BLANKS.slice(entries.length).map((blank) => (
              <li key={blank} aria-hidden="true" data-jukebox-blank="" className={BLANK_CLASS} />
            ))}
          </ol>
        </div>
      </div>

      <figure
        data-jukebox-grille=""
        aria-label={
          peak.count > 0
            ? `Listening activity, most on ${peak.label}: ${peak.count}`
            : "Listening activity"
        }
        className={GRILLE_CLASS}
      >
        {activity.map((point, position) => (
          <span
            key={`${position}:${point.label}`}
            data-jukebox-bar=""
            title={`${point.label}: ${point.count}`}
            style={{ "--level": level(point.count, peak.count) } as CSSProperties}
            className={BAR_CLASS}
          />
        ))}
      </figure>

      {profileHref ? (
        <a
          href={profileHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="The charts on ListenBrainz"
          className={PLATE_CLASS}
        >
          charts by ListenBrainz
        </a>
      ) : (
        <span className={PLATE_CLASS}>charts by ListenBrainz</span>
      )}
    </Box>
  );
}

interface StripProps {
  entry: JukeboxEntry;
  rank: number;
}

function Strip({ entry, rank }: StripProps) {
  const content = (
    <>
      <span aria-hidden="true" className={RANK_CLASS}>
        {rank}
      </span>
      <span className={STRIP_TEXT_CLASS}>
        <b>{entry.name}</b>
        <span data-jukebox-band="">{entry.artist || plays(entry.count)}</span>
      </span>
      {entry.artist && (
        <span aria-hidden="true" className={COUNT_CLASS}>
          ×{entry.count}
        </span>
      )}
    </>
  );

  if (!entry.href) {
    return (
      <span data-jukebox-strip="" className={STRIP_CLASS}>
        {content}
      </span>
    );
  }
  return (
    <a
      href={entry.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${entry.name}${entry.artist ? ` by ${entry.artist}` : ""}, ${plays(entry.count)}, on MusicBrainz`}
      data-jukebox-strip=""
      className={STRIP_CLASS}
    >
      {content}
    </a>
  );
}

function subline(entry: JukeboxEntry): string {
  return entry.artist ? `${entry.artist} · ${plays(entry.count)}` : plays(entry.count);
}

function plays(count: number): string {
  return count === 1 ? "1 play" : `${count} plays`;
}

function hasPlays(chart: JukeboxChart | undefined): boolean {
  return Boolean(
    chart && chart.artists.length + chart.releases.length + chart.recordings.length > 0,
  );
}

function level(count: number, peak: number): string {
  return peak > 0 ? (Math.round((count / peak) * 100) / 100).toString() : "0";
}

function stripsLabel(range: JukeboxRange, kind: JukeboxKind): string {
  const kindLabel = KINDS.find((key) => key.value === kind)?.label;
  const rangeLabel = RANGES.find((key) => key.value === range)?.title;
  return `Top ${kindLabel} ${rangeLabel}`;
}

const NO_POINT: JukeboxActivityPoint = { label: "", count: 0 };

const RANGES = [
  { value: "week", cap: "A", label: "week", title: "of the week" },
  { value: "month", cap: "B", label: "month", title: "of the month" },
  { value: "allTime", cap: "C", label: "all time", title: "of all time" },
] as const;

const KINDS = [
  { value: "artists", cap: "1", label: "artists" },
  { value: "releases", cap: "2", label: "albums" },
  { value: "recordings", cap: "3", label: "tracks" },
] as const;

const BLANKS = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;

const CABINET_FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';

const ARCH_RADIUS = "9rem 9rem 0.5rem 0.5rem / 5.5rem 5.5rem 0.5rem 0.5rem";

const ARCH_CLASS = css({
  position: "relative",
  p: "0.5rem 0.5rem 0.4375rem",
  bg: "linear-gradient(to bottom, #fdfdfd 0%, #b9c0c7 30%, #6f777f 55%, #dfe4e8 80%, #8a929a 100%)",
  borderRadius: ARCH_RADIUS,
  boxShadow:
    "inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 -1px 0 rgba(0, 0, 0, 0.5), 0 1px 0.125rem rgba(0, 0, 0, 0.6)",
});

const TUBES_CLASS = css({
  position: "absolute",
  inset: "0.125rem",
  bg: "conic-gradient(from 180deg at 50% 58%, #ff3b30 0deg, #ff9f0a 50deg, #ffe14a 100deg, #6ee36b 150deg, #4fd6ff 180deg, #6ee36b 210deg, #ffe14a 260deg, #ff9f0a 310deg, #ff3b30 360deg)",
  borderRadius: ARCH_RADIUS,
  boxShadow:
    "inset 0 0.125rem 0.1875rem rgba(255, 255, 255, 0.75), inset 0 -0.125rem 0.25rem rgba(0, 0, 0, 0.35), 0 0 0.75rem rgba(255, 190, 90, 0.55)",
  animation: "jukeboxTubes 14s linear infinite",
  _motionReduce: { animation: "none" },
  _after: {
    position: "absolute",
    inset: "0",
    content: '""',
    opacity: 0.55,
    bg: "radial-gradient(circle, rgba(255, 255, 255, 0.7) 0 0.0625rem, transparent 0.09375rem) 0 0 / 0.4375rem 0.5625rem",
    borderRadius: "inherit",
  },
});

const PANEL_CLASS = css({
  position: "relative",
  bg: "#120b06",
  border: "1px solid #1a0f08",
  borderRadius: "8.5rem 8.5rem 0.25rem 0.25rem / 5rem 5rem 0.25rem 0.25rem",
  boxShadow: "0 0 0 1px rgba(255, 255, 255, 0.55), inset 0 0 0.5rem rgba(0, 0, 0, 0.8)",
  overflow: "hidden",
});

const GLASS_CLASS = css({
  position: "relative",
  h: "8rem",
  bg: "radial-gradient(ellipse at 50% 108%, #a8641c 0%, #4a260c 38%, #160c06 72%)",
  overflow: "hidden",
});

const RECORD_CLASS = css({
  position: "absolute",
  top: "0.625rem",
  left: "50%",
  display: "grid",
  placeItems: "center",
  w: "7rem",
  h: "7rem",
  ml: "-3.5rem",
  bg: "conic-gradient(from 20deg, rgba(255, 255, 255, 0) 0deg, rgba(255, 255, 255, 0.28) 24deg, rgba(255, 255, 255, 0) 52deg, rgba(255, 255, 255, 0) 180deg, rgba(255, 255, 255, 0.2) 206deg, rgba(255, 255, 255, 0) 232deg), repeating-radial-gradient(circle, #0b0b0c 0 0.0625rem, #1d1d1f 0.0625rem 0.125rem)",
  borderRadius: "full",
  boxShadow: "0 0.25rem 0.75rem rgba(0, 0, 0, 0.7), inset 0 0 0 1px rgba(255, 255, 255, 0.12)",
  animation: "spin 5s linear infinite",
  _motionReduce: { animation: "none" },
  "[data-loading] &": { animationPlayState: "paused" },
});

const LABEL_CLASS = css({
  display: "block",
  w: "2.625rem",
  h: "2.625rem",
  bg: "radial-gradient(circle, #1a0f08 0 0.125rem, #d8b25a 0.1875rem, #a8741f 100%)",
  borderRadius: "full",
  boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.7), 0 0 0 0.1875rem rgba(255, 255, 255, 0.06)",
  objectFit: "cover",
});

const ARM_CLASS = css({
  position: "absolute",
  top: "0.875rem",
  right: "3.5rem",
  w: "0.25rem",
  h: "4rem",
  bg: "linear-gradient(to right, #f6f8fa, #8f979f 55%, #d7dce1)",
  borderRadius: "0.125rem",
  boxShadow: "0 0.125rem 0.25rem rgba(0, 0, 0, 0.6)",
  transform: "rotate(22deg)",
  transformOrigin: "50% 0.25rem",
  _before: {
    position: "absolute",
    top: "-0.375rem",
    left: "-0.3125rem",
    content: '""',
    w: "0.875rem",
    h: "0.875rem",
    bg: "radial-gradient(circle at 35% 30%, #ffffff, #9aa2aa 60%, #4d545b)",
    borderRadius: "full",
  },
  _after: {
    position: "absolute",
    bottom: "-0.125rem",
    left: "-0.1875rem",
    content: '""',
    w: "0.625rem",
    h: "0.875rem",
    bg: "linear-gradient(to bottom, #2a2d31, #0d0e10)",
    borderRadius: "0.125rem",
  },
});

const SHEEN_CLASS = css({
  position: "absolute",
  inset: "0",
  bg: "linear-gradient(115deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.04) 34%, rgba(255, 255, 255, 0) 46%)",
  pointerEvents: "none",
});

const CODE_CLASS = css({
  position: "absolute",
  top: "3rem",
  left: "1.375rem",
  display: "grid",
  justifyItems: "center",
  gap: "0.0625rem",
  minW: "2rem",
  p: "0.125rem 0.25rem 0.1875rem",
  color: "#ffb347",
  fontFamily: "mono",
  fontSize: "0.9375rem",
  fontWeight: "700",
  lineHeight: "1",
  bg: "linear-gradient(to bottom, #050302, #1c1109)",
  border: "1px solid #6d737a",
  borderRadius: "0.1875rem",
  boxShadow: "inset 0 1px 0.1875rem rgba(0, 0, 0, 0.9), 0 1px 0 rgba(255, 255, 255, 0.18)",
  textShadow: "0 0 0.375rem rgba(255, 150, 40, 0.9)",
  "& small": {
    color: "#b98b52",
    fontFamily: CABINET_FONT,
    fontSize: "0.375rem",
    fontWeight: "700",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    textShadow: "none",
  },
});

const MARQUEE_CLASS = css({
  position: "absolute",
  right: "0",
  bottom: "0",
  left: "0",
  display: "flex",
  alignItems: "center",
  gap: "0.5rem",
  h: "2.5rem",
  m: "0",
  px: "0.625rem",
  color: "#7d1109",
  bg: "linear-gradient(to bottom, #fffbe9 0%, #fbe9b4 55%, #eecf85 100%)",
  borderTop: "1px solid #fffdf2",
  boxShadow:
    "0 -0.125rem 0.5rem rgba(0, 0, 0, 0.55), inset 0 -1px 0 rgba(125, 70, 10, 0.5), inset 0 0 0.75rem rgba(255, 200, 90, 0.6)",
});

const NUMBER_ONE_CLASS = css({
  flexShrink: 0,
  color: "#b3160b",
  fontFamily: "accent",
  fontSize: "1.25rem",
  lineHeight: "1",
  whiteSpace: "nowrap",
  textShadow: "0 1px 0 rgba(255, 255, 255, 0.8)",
});

const MARQUEE_TEXT_CLASS = css({
  display: "grid",
  flex: "1",
  minW: "0",
  "& b": {
    fontSize: "0.75rem",
    fontWeight: "700",
    letterSpacing: "0.02em",
    textTransform: "uppercase",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    overflow: "hidden",
  },
  "&[data-jukebox-notice]": { textAlign: "center" },
  "& span": {
    color: "#5a3a12",
    fontSize: "0.625rem",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    overflow: "hidden",
  },
});

const KEYBOARD_CLASS = css({
  display: "grid",
  gap: "0.1875rem",
  p: "0.3125rem 0.375rem",
  bg: "linear-gradient(to bottom, #eef1f4 0%, #aab1b8 45%, #7b838b 55%, #c9ced3 100%)",
  borderTop: "1px solid #ffffff",
  borderBottom: "1px solid #3b4046",
});

const KEYS_CLASS = css({
  display: "grid",
  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
  gap: "0.1875rem",
  minW: "0",
  m: "0",
  p: "0",
  border: "0",
});

const KEY_CLASS = css({
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  gap: "0.3125rem",
  h: "1.375rem",
  p: "0 0.25rem",
  color: "#3a2410",
  fontFamily: "inherit",
  fontSize: "0.5625rem",
  fontWeight: "700",
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  whiteSpace: "nowrap",
  bg: "linear-gradient(to bottom, #fffdf4 0%, #f3e6c4 48%, #dcc590 52%, #efe0b8 100%)",
  border: "1px solid #5b4a2a",
  borderRadius: "0.1875rem",
  boxShadow:
    "inset 0 1px 0 #ffffff, 0 0.125rem 0 #4a3a1c, 0 0.1875rem 0.1875rem rgba(0, 0, 0, 0.45)",
  transition: "transform 0.08s ease, box-shadow 0.08s ease",
  cursor: "pointer",
  "& span": {
    display: "grid",
    placeItems: "center",
    w: "0.75rem",
    h: "0.75rem",
    color: "#fff7df",
    fontSize: "0.5rem",
    letterSpacing: "0",
    bg: "#7d1109",
    borderRadius: "full",
  },
  "&[aria-pressed=true]": {
    color: "#fffaf0",
    bg: "linear-gradient(to bottom, #ff9a3d 0%, #e8590c 50%, #c03d04 54%, #ee6e1a 100%)",
    borderColor: "#6b1d00",
    boxShadow:
      "inset 0 0.125rem 0.1875rem rgba(80, 20, 0, 0.6), 0 0 0.375rem rgba(255, 140, 40, 0.7)",
    transform: "translateY(0.125rem)",
    textShadow: "0 0 0.25rem rgba(255, 220, 150, 0.9)",
    "& span": { color: "#b3360a", bg: "#fff1d0" },
  },
  _disabled: { opacity: 0.45, cursor: "default" },
  _focusVisible: { outline: "2px solid #ffffff", outlineOffset: "1px" },
});

const STRIPS_CLASS = css({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gridTemplateRows: "repeat(4, 1.75rem)",
  gridAutoFlow: "column",
  gap: "0.1875rem",
  m: "0",
  p: "0.375rem",
  bg: "linear-gradient(to bottom, #0d0805, #24160c)",
  boxShadow: "inset 0 0.125rem 0.375rem rgba(0, 0, 0, 0.9)",
  listStyle: "none",
});

const STRIP_ITEM_CLASS = css({ display: "block", minW: "0" });

const BLANK_CLASS = css({
  display: "block",
  opacity: 0.28,
  bg: "linear-gradient(to bottom, #fffdf3 0 40%, #b3160b 40% 64%, #f8ecc9 64%)",
  borderRadius: "0.125rem",
});

const STRIP_CLASS = css({
  display: "flex",
  alignItems: "center",
  gap: "0.25rem",
  h: "full",
  pr: "0.25rem",
  pl: "0.1875rem",
  color: "#2a1608",
  textDecoration: "none",
  bg: "linear-gradient(to bottom, #fffdf3 0%, #f8ecc9 100%)",
  borderRadius: "0.125rem",
  boxShadow: "inset 0 0 0 1px rgba(125, 70, 10, 0.35), 0 1px 0 rgba(0, 0, 0, 0.6)",
  "&:is(a)": { cursor: "pointer" },
  "&:is(a):hover": { bg: "linear-gradient(to bottom, #ffffff 0%, #ffe9a8 100%)" },
  _focusVisible: { outline: "2px solid #ffb347", outlineOffset: "1px" },
});

const RANK_CLASS = css({
  display: "grid",
  flexShrink: 0,
  placeItems: "center",
  w: "0.9375rem",
  h: "0.9375rem",
  color: "#ffffff",
  fontSize: "0.5625rem",
  fontWeight: "700",
  bg: "radial-gradient(circle at 35% 30%, #ff7a6b, #b3160b 65%, #6f0a04)",
  borderRadius: "full",
  boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.5), 0 1px 1px rgba(0, 0, 0, 0.5)",
});

const STRIP_TEXT_CLASS = css({
  display: "grid",
  flex: "1",
  gap: "0.0625rem",
  minW: "0",
  fontFamily: "mono",
  "& b": {
    fontSize: "0.5625rem",
    fontWeight: "700",
    lineHeight: "1.15",
    textTransform: "uppercase",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    overflow: "hidden",
  },
  "& [data-jukebox-band]": {
    px: "0.1875rem",
    color: "#fff5e0",
    fontSize: "0.5rem",
    lineHeight: "1.3",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    bg: "#b3160b",
    borderRadius: "1px",
    overflow: "hidden",
  },
});

const COUNT_CLASS = css({
  flexShrink: 0,
  color: "#7d1109",
  fontFamily: "mono",
  fontSize: "0.5625rem",
  fontWeight: "700",
});

const GRILLE_CLASS = css({
  position: "relative",
  display: "flex",
  alignItems: "flex-end",
  gap: "0.125rem",
  h: "2.5rem",
  m: "0.5rem 0 0",
  p: "0.3125rem 0.5rem 0.25rem",
  bg: "radial-gradient(circle, rgba(255, 190, 110, 0.16) 0 0.0625rem, transparent 0.09375rem) 0 0 / 0.25rem 0.25rem, linear-gradient(to bottom, #0a0604, #22130a)",
  border: "0.125rem solid #c7ccd1",
  borderRadius: "0.375rem 0.375rem 1.25rem 1.25rem",
  boxShadow:
    "inset 0 0.125rem 0.5rem rgba(0, 0, 0, 0.9), 0 0 0 1px #4d545b, 0 1px 0 0.0625rem rgba(255, 255, 255, 0.25)",
  overflow: "hidden",
});

const BAR_CLASS = css({
  flex: "1",
  minW: "0",
  h: "calc(var(--level) * 100%)",
  minH: "0.125rem",
  bg: "linear-gradient(to top, #ff5a1f 0%, #ffb347 60%, #fff0a8 100%)",
  borderRadius: "1px 1px 0 0",
  boxShadow: "0 0 0.3125rem rgba(255, 150, 50, 0.75)",
});

const PLATE_CLASS = css({
  display: "block",
  w: "fit-content",
  mx: "auto",
  mt: "0.4375rem",
  p: "0.125rem 0.625rem",
  color: "#4a3204",
  fontSize: "0.5rem",
  fontWeight: "700",
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  textDecoration: "none",
  bg: "linear-gradient(to bottom, #f6dc8c 0%, #c99a2e 50%, #a8791a 54%, #e0bb58 100%)",
  border: "1px solid #5e4208",
  borderRadius: "0.125rem",
  boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.7), 0 1px 0.125rem rgba(0, 0, 0, 0.5)",
  textShadow: "0 1px 0 rgba(255, 240, 180, 0.7)",
  "&:is(a):hover": { filter: "brightness(1.1)" },
  _focusVisible: { outline: "2px solid #ffffff", outlineOffset: "2px" },
});
