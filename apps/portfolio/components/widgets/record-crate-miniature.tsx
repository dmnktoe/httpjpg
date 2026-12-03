import { css } from "styled-system/css";

export interface RecordCrateMiniatureProps {
  cover?: string | null;
}

export function RecordCrateMiniature({ cover }: RecordCrateMiniatureProps) {
  return (
    <span data-record-crate-miniature="" className={FRAME_CLASS}>
      <span data-dock-target="" className={BOX_CLASS}>
        <span aria-hidden="true" data-sleeve="back" className={SLEEVE_CLASS} />
        <span aria-hidden="true" data-sleeve="middle" className={SLEEVE_CLASS} />
        <span data-sleeve="front" className={SLEEVE_CLASS}>
          {cover && <img src={cover} alt="" draggable={false} className={COVER_CLASS} />}
        </span>
        <span aria-hidden="true" className={CRATE_CLASS}>
          <span className={HANDLE_CLASS} />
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

const BOX_CLASS = css({
  position: "relative",
  display: "block",
  w: "2.375rem",
  h: "2.375rem",
});

const SLEEVE_CLASS = css({
  position: "absolute",
  left: "50%",
  w: "1.5rem",
  h: "1.5rem",
  ml: "-0.75rem",
  borderRadius: "0.0625rem",
  boxShadow: "0 0.0625rem 0.125rem rgba(0, 0, 0, 0.4)",
  overflow: "hidden",
  "&[data-sleeve=back]": {
    top: "0.0625rem",
    bg: "linear-gradient(#f4efe3, #cfc6b2)",
    transform: "rotate(-7deg)",
  },
  "&[data-sleeve=middle]": {
    top: "0.125rem",
    bg: "linear-gradient(#3a3a3a, #161616)",
    transform: "rotate(6deg)",
  },
  "&[data-sleeve=front]": {
    top: "0.3125rem",
    bg: "linear-gradient(135deg, #f72585, #7209b7)",
  },
});

const COVER_CLASS = css({ display: "block", w: "full", h: "full", objectFit: "cover" });

const CRATE_CLASS = css({
  position: "absolute",
  right: "0",
  bottom: "0",
  left: "0",
  h: "0.875rem",
  bg: "repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.08) 0 1px, transparent 1px 0.25rem), linear-gradient(to bottom, #c8915a, #8a5a2e)",
  borderTop: "1px solid #e0b07a",
  borderRadius: "0.125rem",
  boxShadow:
    "0 0.125rem 0.1875rem rgba(0, 0, 0, 0.45), inset 0 -0.0625rem 0 rgba(0, 0, 0, 0.25), inset 0 0.25rem 0 -0.1875rem rgba(0, 0, 0, 0.3)",
});

const HANDLE_CLASS = css({
  position: "absolute",
  top: "0.1875rem",
  left: "50%",
  w: "0.625rem",
  h: "0.1875rem",
  ml: "-0.3125rem",
  bg: "#3b2410",
  borderRadius: "full",
  boxShadow: "0 1px 0 rgba(255, 220, 170, 0.4)",
});
