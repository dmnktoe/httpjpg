import { css } from "styled-system/css";

import { NOSTALGIA_ICONS } from "./nostalgia-icons";

export function NostalgiaMiniature() {
  return (
    <span data-nostalgia-miniature="" className={FRAME_CLASS}>
      <style>{CHANNEL_CSS}</style>
      <span className={MONITOR_CLASS}>
        <span data-dock-target="" className={SCREEN_CLASS}>
          {NOSTALGIA_ICONS.map((icon, index) => (
            <img
              key={icon.url}
              src={icon.url}
              alt=""
              draggable={false}
              data-nostalgia-channel=""
              className={CHANNEL_CLASS}
              style={{ animationDelay: `${index * CHANNEL_SECONDS}s` }}
            />
          ))}
          <span aria-hidden="true" className={SCANLINES_CLASS} />
          <span aria-hidden="true" className={GLARE_CLASS} />
        </span>
        <span aria-hidden="true" data-nostalgia-led="" className={LED_CLASS} />
      </span>
      <span aria-hidden="true" className={NECK_CLASS} />
      <span aria-hidden="true" className={FOOT_CLASS} />
    </span>
  );
}

const CHANNEL_SECONDS = 2.5;

const CHANNEL_CSS = `
  @keyframes nostalgia-channel {
    0% { opacity: 0; transform: scaleY(0.04); filter: brightness(2.4); }
    2% { opacity: 1; transform: scaleY(0.04); filter: brightness(2.4); }
    5% { opacity: 1; transform: scaleY(1); filter: brightness(1); }
    24% { opacity: 1; transform: scaleY(1); filter: brightness(1); }
    25%, 100% { opacity: 0; transform: scaleY(1); }
  }
  @keyframes nostalgia-led {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.55; }
  }
  [data-nostalgia-channel] {
    animation: nostalgia-channel ${NOSTALGIA_ICONS.length * CHANNEL_SECONDS}s linear infinite both;
  }
  [data-nostalgia-led] {
    animation: nostalgia-led 2.4s ease-in-out infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    [data-nostalgia-channel], [data-nostalgia-led] { animation: none; }
    [data-nostalgia-channel]:first-child { opacity: 1; }
  }
`;

const FRAME_CLASS = css({
  display: "flex",
  flexDirection: "column",
  justifyContent: "flex-end",
  alignItems: "center",
  w: "full",
  h: "full",
});

const MONITOR_CLASS = css({
  position: "relative",
  display: "block",
  w: "2.25rem",
  h: "1.875rem",
  px: "0.25rem",
  pt: "0.1875rem",
  pb: "0.4375rem",
  bg: "linear-gradient(to bottom, #f2ecdc 0%, #e2d9c2 55%, #c9bea2 100%)",
  borderRadius: "0.3125rem 0.3125rem 0.25rem 0.25rem",
  boxShadow:
    "inset 0 1px 0 rgba(255, 255, 255, 0.85), inset 0 -2px 0 rgba(120, 108, 80, 0.35), 0 0.125rem 0.3125rem rgba(0, 0, 0, 0.45)",
});

const SCREEN_CLASS = css({
  position: "relative",
  display: "block",
  w: "full",
  h: "full",
  bg: "#0c1410",
  borderRadius: "0.25rem / 0.3125rem",
  boxShadow: "inset 0 0 0.25rem rgba(120, 255, 180, 0.35), 0 0 0 1px rgba(80, 70, 50, 0.55)",
  overflow: "hidden",
});

const CHANNEL_CLASS = css({
  position: "absolute",
  inset: "0",
  w: "full",
  h: "full",
  opacity: 0,
  objectFit: "cover",
  imageRendering: "pixelated",
});

const SCANLINES_CLASS = css({
  position: "absolute",
  inset: "0",
  bg: "repeating-linear-gradient(to bottom, rgba(0, 0, 0, 0.28) 0, rgba(0, 0, 0, 0.28) 1px, transparent 1px, transparent 2px)",
  pointerEvents: "none",
});

const GLARE_CLASS = css({
  position: "absolute",
  inset: "0",
  bg: "radial-gradient(ellipse at 30% 18%, rgba(255, 255, 255, 0.35), transparent 55%)",
  pointerEvents: "none",
});

const LED_CLASS = css({
  position: "absolute",
  right: "0.3125rem",
  bottom: "0.15625rem",
  w: "0.1875rem",
  h: "0.125rem",
  bg: "#5dff8f",
  borderRadius: "full",
  boxShadow: "0 0 0.1875rem rgba(93, 255, 143, 0.9)",
});

const NECK_CLASS = css({
  display: "block",
  w: "0.75rem",
  h: "0.1875rem",
  bg: "linear-gradient(to bottom, #cfc4a8, #b3a78a)",
});

const FOOT_CLASS = css({
  display: "block",
  w: "1.375rem",
  h: "0.1875rem",
  bg: "linear-gradient(to bottom, #e2d9c2, #bdb193)",
  borderRadius: "0.25rem 0.25rem 0.125rem 0.125rem",
  boxShadow: "0 1px 2px rgba(0, 0, 0, 0.35)",
});
