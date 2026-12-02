import { useId } from "react";
import { css } from "styled-system/css";

export function WeblocMiniature() {
  const id = useId();
  const paper = `${id}-paper`;
  const shade = `${id}-shade`;

  return (
    <span data-webloc-miniature="" className={FRAME_CLASS}>
      <svg viewBox="0 0 40 40" aria-hidden="true" className={ICON_CLASS}>
        <defs>
          <linearGradient id={paper} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#e3e8ef" />
          </linearGradient>
          <radialGradient id={shade} cx="0.36" cy="0.3" r="0.78">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.6" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.32" />
          </radialGradient>
        </defs>
        <path
          d="M9 2.5h15.5l7 7V36a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 36V4A1.5 1.5 0 0 1 9 2.5z"
          fill={`url(#${paper})`}
          stroke="#aab3c0"
          strokeWidth="0.75"
        />
        <path
          d="M24.5 2.5V8a1.5 1.5 0 0 0 1.5 1.5h5.5z"
          fill="#d9dfe7"
          stroke="#aab3c0"
          strokeWidth="0.75"
          strokeLinejoin="round"
        />
        <g className={ACCENT_CLASS}>
          <circle cx="19.5" cy="22" r="8" fill="currentColor" />
          <circle cx="19.5" cy="22" r="8" fill={`url(#${shade})`} />
          <g fill="none" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="0.7">
            <ellipse cx="19.5" cy="22" rx="3.6" ry="8" />
            <path d="M11.5 22h16M12.6 18h13.8M12.6 26h13.8" />
          </g>
        </g>
        <circle cx="29.5" cy="32" r="4.75" fill="#ffffff" stroke="#aab3c0" strokeWidth="0.75" />
        <path
          d="M27.7 33.8l3.6-3.6M28.7 30.2h2.6v2.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={ACCENT_CLASS}
        />
      </svg>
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

const ICON_CLASS = css({
  display: "block",
  w: "full",
  h: "full",
  filter: "drop-shadow(0 0.125rem 0.25rem rgba(0, 0, 0, 0.35))",
});

const ACCENT_CLASS = css({ color: "var(--work-accent, #2f7de1)" });
