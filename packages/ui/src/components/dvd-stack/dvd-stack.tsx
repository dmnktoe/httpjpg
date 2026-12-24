"use client";

import { type CSSProperties, type KeyboardEvent, useEffect, useRef, type WheelEvent } from "react";
import { css } from "styled-system/css";

import { Box } from "../box/box";

export interface DvdFilm {
  title: string;
  year?: string | null;
  rating?: number | null;
  liked?: boolean;
  rewatch?: boolean;
  watched?: string | null;
  poster?: string | null;
  href: string;
}

export interface DvdStackProps {
  films: DvdFilm[];
  index: number;
  onIndexChange: (index: number) => void;
  loading?: boolean;
}

export function DvdStack({ films, index, onIndexChange, loading = false }: DvdStackProps) {
  const wheel = useRef({ delta: 0, until: 0 });
  const dvdCase = useRef<HTMLAnchorElement>(null);
  const caseHadFocus = useRef(false);
  const current = films[index];
  const last = films.length - 1;

  // Each film mounts a case of its own, which would drop the focus with the old one.
  useEffect(() => {
    if (caseHadFocus.current) {
      caseHadFocus.current = false;
      dvdCase.current?.focus({ preventScroll: true });
    }
  }, [index]);

  const step = (by: number) => {
    const next = Math.min(Math.max(index + by, 0), last);
    if (next !== index) {
      caseHadFocus.current = document.activeElement === dvdCase.current;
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
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    }
  };

  return (
    <Box
      data-dvd-stack=""
      onWheel={handleWheel}
      onKeyDown={handleKeyDown}
      css={{ position: "relative", w: "16rem", pt: "0.5rem" }}
    >
      <fieldset data-dvd-stack-stage="" aria-label="Latest films" className={STAGE_CLASS}>
        {current && (
          <a
            key={`${index}:${current.href}`}
            ref={dvdCase}
            href={current.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${current.title}${current.year ? ` (${current.year})` : ""} on Letterboxd`}
            data-dvd-case=""
            className={CASE_CLASS}
          >
            <span aria-hidden="true" data-dvd-tray="" className={TRAY_CLASS}>
              <span data-dvd-disc="" className={DISC_CLASS} />
            </span>
            <span data-dvd-cover="" className={COVER_CLASS}>
              <span className={ARTWORK_CLASS}>
                {current.poster ? (
                  <img src={current.poster} alt="" draggable={false} className={POSTER_CLASS} />
                ) : (
                  <span className={BLANK_CLASS}>{current.title}</span>
                )}
                <span aria-hidden="true" className={BAND_CLASS}>
                  DVD
                </span>
              </span>
              {index === 0 && (
                <span aria-hidden="true" data-dvd-sticker="" className={STICKER_CLASS}>
                  just watched
                </span>
              )}
            </span>
          </a>
        )}
        <span className={PILE_CLASS}>
          {films.map((film, position) => {
            const style = {
              "--shift": `${SHIFTS[position % SHIFTS.length]}rem`,
              "--tilt": `${TILTS[position % TILTS.length]}deg`,
              ...(film.poster ? { "--spine-art": `url("${film.poster}")` } : {}),
            } as CSSProperties;

            return (
              <button
                key={`${position}:${film.href}`}
                type="button"
                aria-label={`Take out ${film.title}${film.year ? ` (${film.year})` : ""}`}
                aria-pressed={position === index}
                data-dvd-spine=""
                data-art={film.poster ? "" : undefined}
                style={style}
                onClick={() => onIndexChange(position)}
                className={SPINE_CLASS}
              >
                <span aria-hidden="true" className={LOGO_CLASS}>
                  DVD
                </span>
                <span className={SPINE_TITLE_CLASS}>{film.title}</span>
                {film.year && <span className={SPINE_YEAR_CLASS}>{film.year}</span>}
              </button>
            );
          })}
        </span>
        <span aria-hidden="true" className={PLANK_CLASS} />
      </fieldset>
      <div className={SLIP_CLASS}>
        <div data-dvd-slip="" className={RECEIPT_CLASS}>
          <div className={HEADER_CLASS}>
            <span>video store</span>
            {films.length > 1 && (
              <span className={css({ display: "flex", alignItems: "center", gap: "0.25rem" })}>
                <button
                  type="button"
                  aria-label="Previous film"
                  disabled={index === 0}
                  onClick={() => step(-1)}
                  className={ARROW_CLASS}
                >
                  ◀
                </button>
                <span data-dvd-stack-count="" className={COUNT_CLASS}>
                  {index + 1}/{films.length}
                </span>
                <button
                  type="button"
                  aria-label="Next film"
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
                <p className={DETAIL_CLASS}>{details(current)}</p>
              </>
            ) : (
              <p className={TITLE_CLASS}>{loading ? "Rewinding…" : "Nothing watched yet."}</p>
            )}
          </div>
          <div aria-hidden="true" className={FOOT_CLASS}>
            <span data-dvd-barcode="" className={BARCODE_CLASS} />
            <span>be kind · rewind</span>
          </div>
        </div>
      </div>
    </Box>
  );
}

function details(film: DvdFilm): string {
  const marks = [
    film.rating ? stars(film.rating) : null,
    film.liked ? "♥" : null,
    film.rewatch ? "↻" : null,
  ]
    .filter(Boolean)
    .join(" ");
  return [film.year, marks, film.watched ? `seen ${film.watched}` : null]
    .filter(Boolean)
    .join(" · ");
}

function stars(rating: number): string {
  const whole = Math.floor(rating);
  return "★".repeat(whole) + (rating - whole >= 0.5 ? "½" : "");
}

const WHEEL_STEP = 40;
const WHEEL_PAUSE_MS = 140;
const SHIFTS = [0, 0.25, -0.125, 0.375, 0.0625, -0.1875, 0.3125, 0.125];
const TILTS = [0, -0.6, 0.4, -0.3, 0.7, -0.5, 0.2, -0.4];

const STAGE_CLASS = css({
  position: "relative",
  zIndex: "1",
  minW: "0",
  h: "9.75rem",
  m: "0",
  p: "0",
  border: "none",
  outline: "none",
  perspective: "36rem",
});

const STICKER_CLASS = css({
  position: "absolute",
  top: "-0.5rem",
  right: "-0.75rem",
  display: "grid",
  placeItems: "center",
  w: "2.5rem",
  h: "2.5rem",
  p: "0.25rem",
  color: "#1b1b1b",
  fontSize: "0.4375rem",
  fontWeight: "black",
  lineHeight: "1.05",
  letterSpacing: "0.06em",
  textAlign: "center",
  textTransform: "uppercase",
  bg: "radial-gradient(circle at 35% 30%, #fff3a8, #ffd23f 55%, #f0b400)",
  borderRadius: "full",
  boxShadow: "0 0.125rem 0.3125rem rgba(0, 0, 0, 0.45)",
  transform: "rotate(14deg)",
});

const CASE_CLASS = css({
  position: "absolute",
  bottom: "0.625rem",
  left: "0.5rem",
  zIndex: "1",
  display: "block",
  w: "6.25rem",
  h: "8.875rem",
  borderRadius: "0.3125rem 0.1875rem 0.1875rem 0.3125rem",
  perspective: "26rem",
  perspectiveOrigin: "50% 100%",
  _focusVisible: { outline: "2px solid #5b9dd9", outlineOffset: "2px" },
});

const TRAY_CLASS = css({
  position: "absolute",
  inset: "0",
  bg: "linear-gradient(to right, #050505, #17181b 0.5rem, #0b0c0e)",
  borderRadius: "0.3125rem 0.1875rem 0.1875rem 0.3125rem",
  boxShadow:
    "0 0.375rem 0.875rem rgba(0, 0, 0, 0.6), inset 0 0 0 0.125rem #000000, inset 0 0 0.5rem rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.16)",
});

const DISC_CLASS = css({
  position: "absolute",
  top: "50%",
  left: "50%",
  w: "5.25rem",
  h: "5.25rem",
  mt: "-2.625rem",
  ml: "-2.5rem",
  bg: "radial-gradient(circle, #0a0a0b 0 0.3125rem, #2a2c30 0.33rem 0.4375rem, rgba(255, 255, 255, 0.85) 0.46rem 0.8125rem, rgba(190, 198, 208, 0.9) 0.84rem 0.9375rem, rgba(0, 0, 0, 0) 0.97rem), conic-gradient(from 205deg, #d8dde3 0%, #ff9ab0 7%, #ffe08a 13%, #a6ffc4 19%, #8fd8ff 25%, #c4a8ff 31%, #d8dde3 40%, #f6f8fa 54%, #b9c0c8 68%, #8fd8ff 76%, #ffb3d0 83%, #d8dde3 92%)",
  borderRadius: "full",
  boxShadow:
    "0 0 0 1px rgba(0, 0, 0, 0.6), inset 0 0 0 1px rgba(255, 255, 255, 0.75), 0 0.0625rem 0.25rem rgba(0, 0, 0, 0.7)",
});

const COVER_CLASS = css({
  position: "relative",
  display: "block",
  w: "full",
  h: "full",
  pt: "0.25rem",
  pr: "0.25rem",
  pb: "0.25rem",
  pl: "0.5rem",
  bg: "linear-gradient(to right, #050505, #1a1a1a 0.5rem, #101010)",
  borderRadius: "0.3125rem 0.1875rem 0.1875rem 0.3125rem",
  boxShadow:
    "0.125rem 0 0.375rem rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 -1px 0 rgba(0, 0, 0, 0.6)",
  transformOrigin: "0 50%",
  transition: "transform 0.38s cubic-bezier(0.2, 0.8, 0.2, 1)",
  _motionReduce: { transition: "none" },
  "[data-dvd-case]:hover > &, [data-dvd-case]:focus-visible > &": {
    transform: "rotateY(-50deg)",
  },
  _before: {
    position: "absolute",
    top: "0.5rem",
    bottom: "0.5rem",
    left: "0.125rem",
    content: '""',
    w: "0.1875rem",
    bg: "repeating-linear-gradient(to bottom, #2a2a2a 0 1px, #070707 1px 0.1875rem)",
    borderRadius: "full",
  },
});

const ARTWORK_CLASS = css({
  position: "relative",
  display: "block",
  w: "full",
  h: "full",
  bg: "#2a2a2a",
  borderRadius: "0.0625rem",
  overflow: "hidden",
  _after: {
    position: "absolute",
    inset: "0",
    content: '""',
    bg: "linear-gradient(115deg, rgba(255, 255, 255, 0.34) 0%, rgba(255, 255, 255, 0.08) 24%, rgba(255, 255, 255, 0) 42%, rgba(255, 255, 255, 0) 72%, rgba(255, 255, 255, 0.12) 100%)",
    boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.16)",
    pointerEvents: "none",
  },
});

const POSTER_CLASS = css({ display: "block", w: "full", h: "full", objectFit: "cover" });

const BLANK_CLASS = css({
  display: "grid",
  placeItems: "center",
  h: "full",
  p: "0.5rem",
  color: "#f2f2f2",
  fontSize: "0.6875rem",
  fontWeight: "bold",
  textAlign: "center",
  bg: "linear-gradient(160deg, #3a3f55, #14161f)",
});

const BAND_CLASS = css({
  position: "absolute",
  top: "0",
  right: "0",
  left: "0",
  py: "0.0625rem",
  color: "#ffffff",
  fontSize: "0.4375rem",
  fontWeight: "black",
  fontStyle: "italic",
  lineHeight: "1.2",
  letterSpacing: "0.18em",
  textAlign: "center",
  bg: "rgba(0, 0, 0, 0.82)",
});

const PILE_CLASS = css({
  position: "absolute",
  right: "0.5rem",
  bottom: "0.625rem",
  left: "7.5rem",
  display: "flex",
  flexDirection: "column",
  justifyContent: "flex-end",
});

const SPINE_CLASS = css({
  position: "relative",
  display: "flex",
  alignItems: "center",
  gap: "0.25rem",
  w: "full",
  h: "0.875rem",
  pr: "0.25rem",
  pl: "0",
  color: "#ffffff",
  textAlign: "left",
  bg: "linear-gradient(to bottom, #3a3a3a, #121212)",
  border: "none",
  borderRadius: "0.125rem 0.0625rem 0.0625rem 0.125rem",
  boxShadow:
    "0 0.0625rem 0.125rem rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.24), inset 0 -1px 0 rgba(0, 0, 0, 0.55)",
  transform: "translateX(var(--shift)) rotate(var(--tilt))",
  transition: "transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.25s ease",
  cursor: "pointer",
  overflow: "hidden",
  _motionReduce: { transition: "none" },
  _hover: { transform: "translateX(calc(var(--shift) - 0.375rem)) rotate(0deg)" },
  _focusVisible: { outline: "2px solid #5b9dd9", outlineOffset: "1px" },
  "&[aria-pressed=true]": {
    boxShadow:
      "0 0.0625rem 0.125rem rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.24), inset 0 -1px 0 rgba(0, 0, 0, 0.55), inset -0.1875rem 0 0 #f5c400",
    filter: "brightness(1.2)",
    transform: "translateX(calc(var(--shift) - 0.75rem)) rotate(0deg)",
  },
  "&[data-art]::before": {
    position: "absolute",
    inset: "-0.5rem",
    content: '""',
    bgImage: "var(--spine-art)",
    bgSize: "cover",
    bgPosition: "center 40%",
    filter: "blur(3px) saturate(1.4) brightness(0.62)",
  },
  _after: {
    position: "absolute",
    inset: "0",
    content: '""',
    bg: "linear-gradient(to right, rgba(255, 255, 255, 0) calc(100% - 0.5rem), rgba(255, 255, 255, 0.16) calc(100% - 0.4375rem), rgba(255, 255, 255, 0) calc(100% - 0.3125rem)), linear-gradient(to bottom, rgba(255, 255, 255, 0.32), rgba(255, 255, 255, 0.04) 38%, rgba(255, 255, 255, 0) 45%, rgba(0, 0, 0, 0.32))",
    pointerEvents: "none",
  },
});

const LOGO_CLASS = css({
  position: "relative",
  display: "grid",
  flexShrink: 0,
  placeItems: "center",
  alignSelf: "stretch",
  w: "1.125rem",
  fontSize: "0.3125rem",
  fontWeight: "black",
  fontStyle: "italic",
  letterSpacing: "0.08em",
  bg: "#050505",
});

const SPINE_TITLE_CLASS = css({
  position: "relative",
  flex: "1",
  minW: "0",
  fontSize: "0.4375rem",
  fontWeight: "bold",
  lineHeight: "1",
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textShadow: "0 1px 1px rgba(0, 0, 0, 0.8)",
});

const SPINE_YEAR_CLASS = css({
  position: "relative",
  flexShrink: 0,
  color: "rgba(255, 255, 255, 0.75)",
  fontSize: "0.375rem",
  fontVariantNumeric: "tabular-nums",
});

const PLANK_CLASS = css({
  position: "absolute",
  right: "0",
  bottom: "0",
  left: "0",
  zIndex: "2",
  h: "0.625rem",
  bg: "repeating-linear-gradient(179.4deg, rgba(255, 255, 255, 0.09) 0 0.0625rem, rgba(0, 0, 0, 0) 0.0625rem 0.1875rem, rgba(70, 34, 8, 0.1) 0.1875rem 0.25rem, rgba(0, 0, 0, 0) 0.25rem 0.4375rem), linear-gradient(to bottom, #f0c99c 0 0.125rem, #c98f58 0.125rem, #b47c46 55%, #8a5a2e)",
  borderRadius: "0.125rem",
  boxShadow:
    "inset 0 -1px 0 rgba(50, 24, 6, 0.7), 0 0.375rem 0.625rem rgba(0, 0, 0, 0.35), 0 0.75rem 1rem -0.5rem rgba(0, 0, 0, 0.3)",
  _before: {
    position: "absolute",
    top: "100%",
    left: "1.5rem",
    content: '""',
    w: "0.5rem",
    h: "0.75rem",
    bg: "linear-gradient(to right, #3a3a3a, #1f1f1f)",
    clipPath: "polygon(0 0, 100% 0, 0 100%)",
  },
  _after: {
    position: "absolute",
    top: "100%",
    right: "1.5rem",
    content: '""',
    w: "0.5rem",
    h: "0.75rem",
    bg: "linear-gradient(to left, #3a3a3a, #1f1f1f)",
    clipPath: "polygon(0 0, 100% 0, 100% 100%)",
  },
});

const SLIP_CLASS = css({
  position: "relative",
  w: "12.5rem",
  mx: "auto",
  mt: "-0.375rem",
  filter: "drop-shadow(0 0.25rem 0.375rem rgba(0, 0, 0, 0.35))",
  transform: "rotate(-1.5deg)",
});

const RECEIPT_CLASS = css({
  px: "0.625rem",
  pt: "0.75rem",
  pb: "0.75rem",
  color: "#2a2a2a",
  fontFamily: "mono",
  bg: "linear-gradient(to bottom, #e9e6dc, #fbfaf4 0.5rem)",
  maskImage: "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg)",
  maskPosition: "50%",
  maskSize: "0.5rem 100%",
});

const HEADER_CLASS = css({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  mb: "0.25rem",
  pb: "0.1875rem",
  color: "#7a7a7a",
  fontSize: "0.5rem",
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  borderBottom: "1px dashed #b9b5aa",
});

const TITLE_CLASS = css({
  m: "0",
  fontSize: "0.625rem",
  fontWeight: "bold",
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  overflow: "hidden",
});

const DETAIL_CLASS = css({
  m: "0",
  mt: "0.125rem",
  color: "#555555",
  fontSize: "0.5625rem",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  overflow: "hidden",
});

const FOOT_CLASS = css({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  mt: "0.375rem",
  pt: "0.25rem",
  color: "#8a867b",
  fontSize: "0.4375rem",
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  borderTop: "1px dashed #b9b5aa",
});

const BARCODE_CLASS = css({
  w: "3.5rem",
  h: "0.625rem",
  bg: "repeating-linear-gradient(to right, #2a2a2a 0 0.0625rem, rgba(0, 0, 0, 0) 0.0625rem 0.1875rem, #2a2a2a 0.1875rem 0.3125rem, rgba(0, 0, 0, 0) 0.3125rem 0.375rem, #2a2a2a 0.375rem 0.4375rem, rgba(0, 0, 0, 0) 0.4375rem 0.625rem, #2a2a2a 0.625rem 0.75rem, rgba(0, 0, 0, 0) 0.75rem 0.875rem)",
});

const COUNT_CLASS = css({ fontVariantNumeric: "tabular-nums" });

const ARROW_CLASS = css({
  p: "0",
  color: "#2a2a2a",
  fontFamily: "mono",
  fontSize: "0.5rem",
  lineHeight: "1",
  bg: "transparent",
  border: "none",
  cursor: "pointer",
  _hover: { color: "#000000" },
  _disabled: { color: "#c4c0b4", cursor: "default" },
  _focusVisible: { outline: "1px solid #2a2a2a", outlineOffset: "1px" },
});
