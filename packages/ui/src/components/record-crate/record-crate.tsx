"use client";

import { type CSSProperties, type KeyboardEvent, useEffect, useRef, type WheelEvent } from "react";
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
  const stage = useRef<HTMLFieldSetElement>(null);
  const sleeveHadFocus = useRef(false);
  const current = records[index];
  const last = records.length - 1;

  // The front sleeve is a link and the others are buttons, so a flip replaces the focused element.
  useEffect(() => {
    if (sleeveHadFocus.current) {
      sleeveHadFocus.current = false;
      stage.current
        ?.querySelector<HTMLElement>("[data-place=front]")
        ?.focus({ preventScroll: true });
    }
  }, [index]);

  const flipTo = (next: number) => {
    sleeveHadFocus.current = Boolean(document.activeElement?.matches("[data-record-crate-sleeve]"));
    onIndexChange(next);
  };

  const step = (by: number) => {
    const next = Math.min(Math.max(index + by, 0), last);
    if (next !== index) {
      flipTo(next);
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
      css={{ position: "relative", w: "15rem", pt: "1.25rem" }}
    >
      <fieldset
        ref={stage}
        data-record-crate-stage=""
        aria-label="New additions"
        className={STAGE_CLASS}
      >
        <span aria-hidden="true" data-record-crate-back="" className={BACK_CLASS} />
        {records.map((record, position) => {
          const depth = position - index;
          const place =
            depth < 0 ? "gone" : depth === 0 ? "front" : depth <= DEPTH ? "back" : "gone";
          const style = {
            "--depth": Math.max(depth, 0),
            "--lean": `${LEANS[position % LEANS.length]}deg`,
            "--nudge": `${NUDGES[position % NUDGES.length]}rem`,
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
              onClick={() => flipTo(position)}
              className={SLEEVE_CLASS}
            >
              <Sleeve record={record} />
            </button>
          );
        })}
        <div data-record-crate-box="" className={CRATE_CLASS}>
          <span aria-hidden="true" className={HANDLE_CLASS} />
          <div className={HOLDER_CLASS}>
            <div data-record-crate-card="" className={CARD_CLASS}>
              <div className={CARD_HEAD_CLASS}>
                <span className={STAMP_CLASS}>new in</span>
                {records.length > 1 && (
                  <span className={css({ display: "flex", alignItems: "center", gap: "0.25rem" })}>
                    <button
                      type="button"
                      aria-label="Previous record"
                      disabled={index === 0}
                      onClick={() => step(-1)}
                      className={ARROW_CLASS}
                    >
                      ◀
                    </button>
                    <span data-record-crate-count="" className={COUNT_CLASS}>
                      {index + 1}/{records.length}
                    </span>
                    <button
                      type="button"
                      aria-label="Next record"
                      disabled={index === last}
                      onClick={() => step(1)}
                      className={ARROW_CLASS}
                    >
                      ▶
                    </button>
                  </span>
                )}
              </div>
              <div aria-live="polite">
                {current ? (
                  <>
                    <p className={TITLE_CLASS}>{current.title}</p>
                    <p className={DETAIL_CLASS}>
                      {[current.artist, current.meta].filter(Boolean).join(" · ")}
                    </p>
                  </>
                ) : (
                  <p className={TITLE_CLASS}>{loading ? "Digging…" : "The crate is empty."}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </fieldset>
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
const LEANS = [0.6, -1.4, 0.9, -0.5, 1.6, -1.1, 0.3, -1.8];
const NUDGES = [0.0625, -0.1875, 0.125, 0.25, -0.125, 0.1875, -0.25, 0];
const WHEEL_STEP = 40;
const WHEEL_PAUSE_MS = 140;

const STAGE_CLASS = css({
  position: "relative",
  minW: "0",
  h: "11rem",
  m: "0",
  p: "0",
  border: "none",
  outline: "none",
  perspective: "40rem",
  perspectiveOrigin: "50% 10%",
});

const SLEEVE_CLASS = css({
  position: "absolute",
  bottom: "2.25rem",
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
    filter: "brightness(calc(1 - var(--depth) * 0.12))",
    transform:
      "translate(var(--nudge), calc(var(--depth) * -0.5rem)) translateZ(calc(var(--depth) * -0.875rem)) rotateX(6deg) rotate(var(--lean))",
  },
  "&[data-place=back]:hover, &[data-place=back]:focus-visible": {
    filter: "brightness(1)",
    transform:
      "translate(var(--nudge), max(calc(var(--depth) * -0.5rem - 1.75rem), -3.75rem)) translateZ(calc(var(--depth) * -0.875rem)) rotateX(-4deg)",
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
    bg: "radial-gradient(circle closest-side, rgba(255, 255, 255, 0) 0 86%, rgba(255, 255, 255, 0.1) 88% 90%, rgba(0, 0, 0, 0.08) 91% 93%, rgba(255, 255, 255, 0) 95%), linear-gradient(125deg, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0) 38%, rgba(0, 0, 0, 0.14) 100%)",
    boxShadow:
      "inset 0 1px 0 rgba(255, 255, 255, 0.5), inset 0.125rem 0 0.125rem -0.0625rem rgba(255, 255, 255, 0.28), inset -0.1875rem 0 0.1875rem -0.125rem rgba(0, 0, 0, 0.35)",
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
  top: "-0.375rem",
  left: "0.5rem",
  w: "6rem",
  h: "6rem",
  bg: "radial-gradient(circle, #0c0c0c 0 0.0625rem, #f4e9cf 0.075rem 0.15rem, #e94f37 0.17rem 0.875rem, #111111 0.9rem 1rem, rgba(0, 0, 0, 0) 1.05rem), conic-gradient(from 28deg, rgba(255, 255, 255, 0) 0 4%, rgba(255, 255, 255, 0.3) 9%, rgba(255, 255, 255, 0) 15% 50%, rgba(255, 255, 255, 0.2) 58%, rgba(255, 255, 255, 0) 65%), repeating-radial-gradient(circle, #121212 0 0.0625rem, #242424 0.09375rem 0.125rem)",
  borderRadius: "full",
  boxShadow: "0 0 0 1px #000000, inset 0 0 0 0.0625rem rgba(255, 255, 255, 0.14)",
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
  flexDirection: "column",
  alignItems: "center",
  w: "13rem",
  h: "4.75rem",
  ml: "-6.5rem",
  pt: "0.375rem",
  bg: "radial-gradient(circle at 0.5rem 1.125rem, #f1d9b4 0 0.03125rem, #4a2c14 0.04rem 0.09375rem, rgba(0, 0, 0, 0) 0.11rem), radial-gradient(circle at calc(100% - 0.5rem) 1.125rem, #f1d9b4 0 0.03125rem, #4a2c14 0.04rem 0.09375rem, rgba(0, 0, 0, 0) 0.11rem), radial-gradient(circle at 0.5rem 3.5rem, #f1d9b4 0 0.03125rem, #4a2c14 0.04rem 0.09375rem, rgba(0, 0, 0, 0) 0.11rem), radial-gradient(circle at calc(100% - 0.5rem) 3.5rem, #f1d9b4 0 0.03125rem, #4a2c14 0.04rem 0.09375rem, rgba(0, 0, 0, 0) 0.11rem), linear-gradient(to bottom, rgba(0, 0, 0, 0) calc(50% - 0.0625rem), rgba(30, 14, 4, 0.75) calc(50% - 0.0625rem) 50%, rgba(255, 226, 184, 0.4) 50% calc(50% + 0.0625rem), rgba(0, 0, 0, 0) calc(50% + 0.0625rem)), repeating-linear-gradient(178.6deg, rgba(255, 255, 255, 0.07) 0 0.0625rem, rgba(0, 0, 0, 0) 0.0625rem 0.25rem, rgba(60, 28, 6, 0.09) 0.25rem 0.3125rem, rgba(0, 0, 0, 0) 0.3125rem 0.5625rem, rgba(60, 28, 6, 0.06) 0.5625rem 0.75rem), linear-gradient(to bottom, #cf9a62, #b07a45 49%, #c58f58 51%, #96622f)",
  borderTop: "2px solid #e6bb8c",
  borderRadius: "0.1875rem",
  boxShadow:
    "inset 0.5rem 0 0.5rem -0.375rem rgba(0, 0, 0, 0.4), inset -0.5rem 0 0.5rem -0.375rem rgba(0, 0, 0, 0.4), inset 0 -0.25rem 0.375rem -0.125rem rgba(0, 0, 0, 0.35), 0 0.0625rem 0 #5a3615, 0 0.5rem 0.75rem -0.125rem rgba(0, 0, 0, 0.45), 0 0.875rem 1.25rem -0.5rem rgba(0, 0, 0, 0.4)",
});

const BACK_CLASS = css({
  position: "absolute",
  bottom: "4.625rem",
  left: "50%",
  w: "11.25rem",
  h: "1.375rem",
  ml: "-5.625rem",
  bg: "repeating-linear-gradient(178.6deg, rgba(255, 255, 255, 0.05) 0 0.0625rem, rgba(0, 0, 0, 0) 0.0625rem 0.3125rem), linear-gradient(to bottom, #8a5a2d, #432711)",
  borderTop: "2px solid #c08a55",
  boxShadow: "inset 0 -0.75rem 0.75rem -0.25rem rgba(0, 0, 0, 0.6)",
  _before: {
    position: "absolute",
    top: "-2px",
    right: "100%",
    bottom: "0",
    content: '""',
    w: "0.875rem",
    bg: "linear-gradient(to bottom, #a26c38, #54321a)",
    clipPath: "polygon(100% 0, 100% 100%, 0 100%)",
  },
  _after: {
    position: "absolute",
    top: "-2px",
    bottom: "0",
    left: "100%",
    content: '""',
    w: "0.875rem",
    bg: "linear-gradient(to bottom, #8d5c2e, #432711)",
    clipPath: "polygon(0 0, 100% 100%, 0 100%)",
  },
});

const HANDLE_CLASS = css({
  flexShrink: 0,
  w: "2.25rem",
  h: "0.5rem",
  bg: "#2a1608",
  borderRadius: "full",
  boxShadow: "inset 0 0.125rem 0.1875rem rgba(0, 0, 0, 0.8), 0 1px 0 rgba(255, 255, 255, 0.25)",
});

const HOLDER_CLASS = css({
  position: "relative",
  w: "10rem",
  mt: "0.3125rem",
  p: "0.125rem",
  bg: "linear-gradient(to bottom, #e8cf86, #b8913a 50%, #8f6c22)",
  borderRadius: "0.1875rem",
  boxShadow: "0 1px 0.125rem rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.5)",
  _before: {
    position: "absolute",
    top: "50%",
    left: "-0.3125rem",
    content: '""',
    w: "0.25rem",
    h: "0.25rem",
    mt: "-0.125rem",
    bg: "radial-gradient(circle at 35% 35%, #f6e2a8, #8f6c22)",
    borderRadius: "full",
  },
  _after: {
    position: "absolute",
    top: "50%",
    right: "-0.3125rem",
    content: '""',
    w: "0.25rem",
    h: "0.25rem",
    mt: "-0.125rem",
    bg: "radial-gradient(circle at 35% 35%, #f6e2a8, #8f6c22)",
    borderRadius: "full",
  },
});

const CARD_CLASS = css({
  px: "0.375rem",
  py: "0.25rem",
  color: "#2a2a2a",
  fontFamily: "mono",
  bg: "#f8f3e2",
  borderRadius: "0.0625rem",
  boxShadow: "inset 0 1px 0.125rem rgba(0, 0, 0, 0.25)",
});

const CARD_HEAD_CLASS = css({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  mb: "0.125rem",
  pb: "0.0625rem",
  borderBottom: "1px solid #e07a6f",
});

const STAMP_CLASS = css({
  color: "#c0392b",
  fontSize: "0.4375rem",
  fontWeight: "bold",
  letterSpacing: "0.2em",
  textTransform: "uppercase",
});

const TITLE_CLASS = css({
  m: "0",
  fontSize: "0.5625rem",
  fontWeight: "bold",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  overflow: "hidden",
});

const DETAIL_CLASS = css({
  m: "0",
  color: "#5a5a5a",
  fontSize: "0.5rem",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  overflow: "hidden",
});

const COUNT_CLASS = css({
  color: "#6a6a6a",
  fontSize: "0.4375rem",
  fontVariantNumeric: "tabular-nums",
});

const ARROW_CLASS = css({
  p: "0",
  color: "#2a2a2a",
  fontFamily: "mono",
  fontSize: "0.4375rem",
  lineHeight: "1",
  bg: "transparent",
  border: "none",
  cursor: "pointer",
  _hover: { color: "#000000" },
  _disabled: { color: "#c9c1a8", cursor: "default" },
  _focusVisible: { outline: "1px solid #2a2a2a", outlineOffset: "1px" },
});
