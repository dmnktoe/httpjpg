import { css } from "styled-system/css";

export interface DvdMiniatureProps {
  poster?: string | null;
}

export function DvdMiniature({ poster }: DvdMiniatureProps) {
  return (
    <span data-dvd-miniature="" className={FRAME_CLASS}>
      <span data-dock-target="" className={CASE_CLASS}>
        <span className={ARTWORK_CLASS}>
          {poster && <img src={poster} alt="" draggable={false} className={POSTER_CLASS} />}
          <span aria-hidden="true" className={BAND_CLASS} />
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
  position: "relative",
  display: "block",
  w: "1.6875rem",
  h: "2.375rem",
  pt: "0.125rem",
  pr: "0.125rem",
  pb: "0.125rem",
  pl: "0.25rem",
  bg: "linear-gradient(to right, #050505, #1c1c1c 0.25rem, #101010)",
  borderRadius: "0.1875rem 0.125rem 0.125rem 0.1875rem",
  boxShadow:
    "0 0.125rem 0.25rem rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.2), inset 0 -1px 0 rgba(0, 0, 0, 0.6)",
  _before: {
    position: "absolute",
    top: "0.25rem",
    bottom: "0.25rem",
    left: "0.0625rem",
    content: '""',
    w: "0.125rem",
    bg: "repeating-linear-gradient(to bottom, #2e2e2e 0 1px, #080808 1px 0.125rem)",
    borderRadius: "full",
  },
});

const ARTWORK_CLASS = css({
  position: "relative",
  display: "block",
  w: "full",
  h: "full",
  bg: "linear-gradient(160deg, #3a3f55, #14161f)",
  borderRadius: "0.0625rem",
  overflow: "hidden",
  _after: {
    position: "absolute",
    inset: "0",
    content: '""',
    bg: "linear-gradient(115deg, rgba(255, 255, 255, 0.38) 0%, rgba(255, 255, 255, 0.08) 26%, rgba(255, 255, 255, 0) 44%)",
    boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.16)",
  },
});

const POSTER_CLASS = css({ display: "block", w: "full", h: "full", objectFit: "cover" });

const BAND_CLASS = css({
  position: "absolute",
  top: "0",
  right: "0",
  left: "0",
  h: "0.25rem",
  bg: "rgba(0, 0, 0, 0.85)",
});
