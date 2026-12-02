import { css } from "styled-system/css";

import { NOSTALGIA_ICONS } from "./nostalgia-icons";

export function NostalgiaMiniature() {
  return (
    <span data-nostalgia-miniature="" className={FRAME_CLASS}>
      <style>{CHANNEL_CSS}</style>
      <span className={MONITOR_CLASS}>
        <span className={BEZEL_CLASS}>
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
        </span>
        <span aria-hidden="true" className={VENTS_CLASS} />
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
  px: "0.1875rem",
  pt: "0.125rem",
  pb: "0.375rem",
  bg: "linear-gradient(to bottom, #f4f6f8 0%, #cfd4d9 52%, #aab1b9 100%)",
  border: "1px solid #6f7780",
  borderRadius: "0.25rem 0.25rem 0.1875rem 0.1875rem",
  boxShadow:
    "inset 0 1px 0 #ffffff, inset 0 -1px 0 rgba(80, 88, 98, 0.5), 0 0.125rem 0.1875rem rgba(0, 0, 0, 0.35)",
});

const BEZEL_CLASS = css({
  display: "block",
  h: "full",
  p: "1px",
  bg: "linear-gradient(to bottom, #5f666e, #e3e7eb)",
  borderRadius: "0.1875rem",
});

const SCREEN_CLASS = css({
  position: "relative",
  display: "block",
  h: "full",
  bg: "#0c1410",
  borderRadius: "0.125rem",
  boxShadow: "inset 0 0 0 1px rgba(0, 0, 0, 0.7)",
  overflow: "hidden",
});

const CHANNEL_CLASS = css({
  position: "absolute",
  inset: "0",
  w: "full",
  h: "full",
  opacity: 0,
  objectFit: "cover",
});

const SCANLINES_CLASS = css({
  position: "absolute",
  inset: "0",
  bg: "repeating-linear-gradient(to bottom, rgba(0, 0, 0, 0.16) 0, rgba(0, 0, 0, 0.16) 1px, transparent 1px, transparent 2px)",
  pointerEvents: "none",
});

const GLARE_CLASS = css({
  position: "absolute",
  inset: "0",
  bg: "linear-gradient(118deg, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0.12) 30%, transparent 30.5%), radial-gradient(ellipse at center, transparent 60%, rgba(0, 0, 0, 0.35))",
  pointerEvents: "none",
});

const VENTS_CLASS = css({
  position: "absolute",
  bottom: "0.125rem",
  left: "0.25rem",
  w: "0.5rem",
  h: "0.125rem",
  bg: "repeating-linear-gradient(to right, rgba(60, 66, 74, 0.55) 0, rgba(60, 66, 74, 0.55) 1px, transparent 1px, transparent 2px)",
});

const LED_CLASS = css({
  position: "absolute",
  right: "0.25rem",
  bottom: "0.125rem",
  w: "0.125rem",
  h: "0.125rem",
  bg: "#5dff8f",
  borderRadius: "full",
  boxShadow: "0 0 0 0.5px rgba(0, 0, 0, 0.45), 0 0 0.1875rem #5dff8f",
});

const NECK_CLASS = css({
  display: "block",
  w: "0.75rem",
  h: "0.1875rem",
  bg: "linear-gradient(to bottom, #8e959d, #c4c9cf)",
  boxShadow: "inset 1px 0 0 rgba(80, 88, 98, 0.5), inset -1px 0 0 rgba(80, 88, 98, 0.5)",
});

const FOOT_CLASS = css({
  display: "block",
  w: "1.5rem",
  h: "0.25rem",
  bg: "linear-gradient(to bottom, #e9ecef, #a9b0b8)",
  border: "1px solid #6f7780",
  borderRadius: "0.1875rem 0.1875rem 0.125rem 0.125rem",
  boxShadow: "inset 0 1px 0 #ffffff, 0 1px 1px rgba(0, 0, 0, 0.3)",
});
