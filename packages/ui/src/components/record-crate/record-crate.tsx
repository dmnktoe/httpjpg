"use client";

import { type CSSProperties, type KeyboardEvent, useRef, type WheelEvent } from "react";
import { css } from "styled-system/css";

import { Box } from "../box/box";

export interface CrateRecord {
  title: string;
  artist: string;
  meta?: string | null;
  cover?: string | null;
  href: string;
}

export interface RecordCrateProps {
  records: CrateRecord[];
  index: number;
  onIndexChange: (index: number) => void;
  loading?: boolean;
}

export function RecordCrate({ records, index, onIndexChange, loading = false }: RecordCrateProps) {
  const wheel = useRef({ delta: 0, until: 0 });
  const current = records[index];
  const last = records.length - 1;

  const step = (by: number) => {
    const next = Math.min(Math.max(index + by, 0), last);
    if (next !== index) {
      onIndexChange(next);
    }
  };

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    const now = event.timeStamp;
    if (now < wheel.current.until) {
      return;
    }
    wheel.current.delta += event.deltaY;
    if (Math.abs(wheel.current.delta) >= WHEEL_STEP) {
      step(wheel.current.delta > 0 ? 1 : -1);
      wheel.current = { delta: 0, until: now + WHEEL_PAUSE_MS };
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      step(-1);
    }
  };

  return (
    <Box
      data-record-crate=""
      onWheel={handleWheel}
      onKeyDown={handleKeyDown}
      css={{ display: "flex", flexDirection: "column", bg: "#ffffff" }}
    >
      <fieldset data-record-crate-stage="" aria-label="New additions" className={STAGE_CLASS}>
        {records.map((record, position) => {
          const depth = position - index;
          const place =
            depth < 0 ? "gone" : depth === 0 ? "front" : depth <= DEPTH ? "back" : "gone";
          const style = {
            "--depth": Math.max(depth, 0),
            zIndex: records.length - Math.abs(depth),
          } as CSSProperties;

          if (place === "front") {
            return (
              <a
                key={`${position}:${record.href}`}
                href={record.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${record.title} by ${record.artist} on Discogs`}
                data-record-crate-sleeve=""
                data-place={place}
                style={style}
                className={SLEEVE_CLASS}
              >
                <span aria-hidden="true" data-record-crate-disc="" className={DISC_CLASS} />
                <Sleeve record={record} />
              </a>
            );
          }

          return (
            <button
              key={`${position}:${record.href}`}
              type="button"
              aria-label={`Flip to ${record.title} by ${record.artist}`}
              aria-hidden={place === "gone" || undefined}
              tabIndex={place === "gone" ? -1 : undefined}
              data-record-crate-sleeve=""
              data-place={place}
              style={style}
              onClick={() => onIndexChange(position)}
              className={SLEEVE_CLASS}
            >
              <Sleeve record={record} />
            </button>
          );
        })}
        <span aria-hidden="true" data-record-crate-box="" className={CRATE_CLASS}>
          <span className={HANDLE_CLASS} />
          <span className={STAMP_CLASS}>new in</span>
        </span>
      </fieldset>
      <Box
        css={{
          display: "grid",
          gridTemplateColumns: "1fr auto",
          alignItems: "center",
          gap: "2",
          minH: "2.75rem",
          px: "0.5rem",
          py: "0.375rem",
          bg: "linear-gradient(to bottom, #fbfbfb, #ededed)",
          borderTop: "1px solid #c9c9c9",
        }}
      >
        <Box aria-live="polite" css={{ minW: "0" }}>
          {current ? (
            <>
              <p className={TITLE_CLASS}>{current.title}</p>
              <p className={DETAIL_CLASS}>
                {[current.artist, current.meta].filter(Boolean).join(" · ")}
              </p>
            </>
          ) : (
            <p className={DETAIL_CLASS}>{loading ? "Digging…" : "The crate is empty."}</p>
          )}
        </Box>
        {records.length > 1 && (
          <Box css={{ display: "flex", alignItems: "center", gap: "1.5" }}>
            <span data-record-crate-count="" className={COUNT_CLASS}>
              {index + 1}/{records.length}
            </span>
            <span className={css({ display: "flex" })}>
              <button
                type="button"
                aria-label="Previous record"
                disabled={index === 0}
                onClick={() => step(-1)}
                className={SEGMENT_CLASS}
              >
                ◀
              </button>
              <button
                type="button"
                aria-label="Next record"
                disabled={index === last}
                onClick={() => step(1)}
                className={SEGMENT_CLASS}
              >
                ▶
              </button>
            </span>
          </Box>
        )}
      </Box>
    </Box>
  );
}

function Sleeve({ record }: { record: CrateRecord }) {
  return (
    <span data-record-crate-cover="" className={COVER_CLASS}>
      {record.cover ? (
        <img src={record.cover} alt="" draggable={false} className={IMAGE_CLASS} />
      ) : (
        <span className={BLANK_CLASS}>{record.title}</span>
      )}
    </span>
  );
}

const DEPTH = 5;
const WHEEL_STEP = 40;
const WHEEL_PAUSE_MS = 140;

const STAGE_CLASS = css({
  position: "relative",
  minW: "0",
  h: "11.5rem",
  m: "0",
  p: "0",
  bg: "radial-gradient(ellipse at 50% 30%, #4a4440 0%, #2a2624 70%, #1d1a19 100%)",
  border: "none",
  outline: "none",
  perspective: "40rem",
  perspectiveOrigin: "50% 10%",
  overflow: "hidden",
});

const SLEEVE_CLASS = css({
  position: "absolute",
  bottom: "1.25rem",
  left: "50%",
  w: "7rem",
  h: "7rem",
  ml: "-3.5rem",
  p: "0",
  bg: "transparent",
  border: "none",
  transformOrigin: "50% 100%",
  transition:
    "transform 0.32s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.25s ease, filter 0.25s ease",
  cursor: "pointer",
  _motionReduce: { transition: "none" },
  _focusVisible: { outline: "2px solid #5b9dd9", outlineOffset: "2px" },
  "&[data-place=front]": { transform: "rotateX(-4deg)" },
  "&[data-place=front]:hover, &[data-place=front]:focus-visible": {
    transform: "translateY(-0.375rem) rotateX(-18deg)",
  },
  "&[data-place=back]": {
    filter: "brightness(calc(1 - var(--depth) * 0.13))",
    transform:
      "translateY(calc(var(--depth) * -0.5rem)) translateZ(calc(var(--depth) * -0.875rem)) rotateX(6deg)",
  },
  "&[data-place=back]:hover, &[data-place=back]:focus-visible": {
    filter: "brightness(1)",
    transform:
      "translateY(max(calc(var(--depth) * -0.5rem - 2.25rem), -3.25rem)) translateZ(calc(var(--depth) * -0.875rem)) rotateX(-4deg)",
  },
  "&[data-place=gone]": {
    opacity: "0",
    transform: "translateY(2rem) rotateX(-80deg)",
    pointerEvents: "none",
  },
});

const COVER_CLASS = css({
  position: "relative",
  display: "block",
  w: "full",
  h: "full",
  bg: "#d9d2c3",
  border: "1px solid rgba(0, 0, 0, 0.45)",
  borderRadius: "0.0625rem",
  boxShadow: "0 0.25rem 0.75rem rgba(0, 0, 0, 0.55)",
  overflow: "hidden",
  _after: {
    position: "absolute",
    inset: "0",
    content: '""',
    bg: "linear-gradient(125deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0) 38%, rgba(0, 0, 0, 0.12) 100%)",
    pointerEvents: "none",
  },
});

const IMAGE_CLASS = css({ display: "block", w: "full", h: "full", objectFit: "cover" });

const BLANK_CLASS = css({
  display: "grid",
  placeItems: "center",
  h: "full",
  p: "0.75rem",
  color: "#3a3a3a",
  fontSize: "0.6875rem",
  fontWeight: "bold",
  textAlign: "center",
  bg: "repeating-linear-gradient(45deg, #e4ddcf 0 0.5rem, #d6cdbc 0.5rem 1rem)",
});

const DISC_CLASS = css({
  position: "absolute",
  top: "0.25rem",
  left: "0.5rem",
  w: "6rem",
  h: "6rem",
  bg: "radial-gradient(circle, #e94f37 0 0.875rem, #111 0.9rem 1rem, #1b1b1b 1.05rem), repeating-radial-gradient(circle, #151515 0 0.125rem, #262626 0.1875rem)",
  backgroundBlendMode: "normal, normal",
  borderRadius: "full",
  boxShadow: "0 0 0 1px #000",
  transition: "transform 0.32s cubic-bezier(0.2, 0.8, 0.2, 1)",
  pointerEvents: "none",
  _motionReduce: { transition: "none" },
  "[data-place=front]:hover > &, [data-place=front]:focus-visible > &": {
    transform: "translateY(-2rem)",
  },
});

const CRATE_CLASS = css({
  position: "absolute",
  bottom: "0",
  left: "50%",
  zIndex: "100",
  display: "flex",
  justifyContent: "center",
  w: "10rem",
  h: "3.75rem",
  ml: "-5rem",
  bg: "linear-gradient(to bottom, rgba(0, 0, 0, 0) 0 47%, rgba(40, 20, 6, 0.75) 47% 53%, rgba(0, 0, 0, 0) 53%), repeating-linear-gradient(92deg, rgba(255, 255, 255, 0.05) 0 0.1875rem, rgba(0, 0, 0, 0.06) 0.1875rem 0.4375rem), linear-gradient(to bottom, #c08a55, #9a6634)",
  borderTop: "2px solid #d9a878",
  borderRadius: "0.1875rem 0.1875rem 0 0",
  boxShadow:
    "inset 0.5rem 0 0.5rem -0.375rem rgba(0, 0, 0, 0.45), inset -0.5rem 0 0.5rem -0.375rem rgba(0, 0, 0, 0.45), 0 -0.125rem 0.5rem rgba(0, 0, 0, 0.5)",
});

const HANDLE_CLASS = css({
  position: "absolute",
  top: "0.5rem",
  w: "2.25rem",
  h: "0.5rem",
  bg: "#2a1608",
  borderRadius: "full",
  boxShadow: "inset 0 0.125rem 0.1875rem rgba(0, 0, 0, 0.8), 0 1px 0 rgba(255, 255, 255, 0.25)",
});

const STAMP_CLASS = css({
  position: "absolute",
  bottom: "0.5rem",
  px: "0.375rem",
  color: "rgba(40, 18, 4, 0.7)",
  fontFamily: "mono",
  fontSize: "0.5625rem",
  fontWeight: "bold",
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  border: "1px solid rgba(40, 18, 4, 0.55)",
  transform: "rotate(-3deg)",
});

const TITLE_CLASS = css({
  m: "0",
  color: "#1a1a1a",
  fontSize: "0.6875rem",
  fontWeight: "bold",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  overflow: "hidden",
});

const DETAIL_CLASS = css({
  m: "0",
  color: "#6a6a6a",
  fontSize: "0.625rem",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  overflow: "hidden",
});

const COUNT_CLASS = css({
  color: "#8a8a8a",
  fontSize: "0.5625rem",
  fontVariantNumeric: "tabular-nums",
});

const SEGMENT_CLASS = css({
  h: "1rem",
  px: "0.375rem",
  color: "#4a4a4a",
  fontSize: "0.5625rem",
  lineHeight: "1",
  bg: "linear-gradient(to bottom, #fefefe 0%, #f1f1f1 45%, #dedede 55%, #d2d2d2 100%)",
  border: "1px solid #858585",
  boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.95)",
  cursor: "pointer",
  "&:first-of-type": { borderRadius: "0.25rem 0 0 0.25rem" },
  "&:not(:first-of-type)": { borderLeft: "none" },
  "&:last-of-type": { borderRadius: "0 0.25rem 0.25rem 0" },
  _active: { bg: "linear-gradient(to bottom, #c4c4c4 0%, #d0d0d0 45%, #dadada 55%, #e6e6e6 100%)" },
  _disabled: { color: "#b4b4b4", cursor: "default" },
  _focusVisible: { outline: "2px solid #5b9dd9", outlineOffset: "1px" },
});
