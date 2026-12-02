import { css, cx } from "styled-system/css";

export interface MinimizeBadgeProps {
  label: string;
  onMinimize: () => void;
  placement?: "inside" | "outside";
}

export function MinimizeBadge({ label, onMinimize, placement = "inside" }: MinimizeBadgeProps) {
  return (
    <button
      type="button"
      data-minimize-badge=""
      aria-label={label}
      title="Minimize"
      onClick={onMinimize}
      className={cx(BADGE_CLASS, placement === "inside" ? INSIDE_CLASS : OUTSIDE_CLASS)}
    >
      <svg aria-hidden="true" viewBox="0 0 10 10" className={GLYPH_CLASS}>
        <path d="M2.5 5h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </button>
  );
}

const BADGE_CLASS = css({
  position: "absolute",
  zIndex: "1",
  display: "grid",
  placeItems: "center",
  w: "1.125rem",
  h: "1.125rem",
  p: "0",
  color: "white",
  opacity: 0,
  bg: "rgba(0, 0, 0, 0.55)",
  border: "1px solid rgba(255, 255, 255, 0.5)",
  borderRadius: "full",
  boxShadow: "0 1px 4px rgba(0, 0, 0, 0.35)",
  backdropFilter: "blur(6px)",
  transform: "scale(0.6)",
  transition: "opacity 0.15s ease, transform 0.15s ease, filter 0.15s ease",
  cursor: "pointer",
  "[data-dock-window]:hover &, [data-dock-window]:focus-within &": {
    opacity: 1,
    transform: "scale(1)",
  },
  _hover: { filter: "brightness(1.15)" },
  _active: { transform: "scale(0.88)" },
  _focusVisible: { outline: "2px solid white", outlineOffset: "2px" },
  "@media (hover: none)": { opacity: 1, transform: "none" },
});

const INSIDE_CLASS = css({ top: "0.375rem", right: "0.375rem" });

const OUTSIDE_CLASS = css({ top: "-0.375rem", right: "-0.375rem" });

const GLYPH_CLASS = css({ w: "0.625rem", h: "0.625rem" });
