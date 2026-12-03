"use client";

import { useId, useState } from "react";
import { css } from "styled-system/css";

import { Box } from "../box/box";

export type BuddyStatus = "online" | "idle" | "dnd" | "offline";

export interface BuddyActivity {
  text: string;
  icon?: string | null;
  meta?: string | null;
}

export interface BuddyListProps {
  name: string;
  avatarSrc?: string | null;
  status: BuddyStatus;
  message?: string | null;
  activity?: BuddyActivity | null;
  loading?: boolean;
  onMinimize?: () => void;
  onClose?: () => void;
}

export function BuddyList({
  name,
  avatarSrc,
  status,
  message,
  activity,
  loading = false,
  onMinimize,
  onClose,
}: BuddyListProps) {
  const orbId = `${useId().replace(/[^\w-]/g, "")}-orb`;
  const [buzzed, setBuzzed] = useState(false);
  const [shaking, setShaking] = useState(false);
  const online = status !== "offline";

  function handleBuzz() {
    setBuzzed(true);
    setShaking(true);
  }

  return (
    <Box
      data-buddy-list=""
      data-shaking={shaking || undefined}
      onAnimationEnd={() => setShaking(false)}
      css={{
        position: "relative",
        p: "0 0.3125rem 0.25rem",
        color: "#1d2b12",
        fontFamily: SKIN_FONT,
        fontSize: "0.6875rem",
        lineHeight: "1.25",
        bg: "linear-gradient(to bottom, #e6fbb5 0%, #a6e353 14%, #74c92b 48%, #5db31a 52%, #86d63f 100%)",
        border: "1px solid #3d7a10",
        borderRadius: "1.25rem 1.25rem 1rem 1rem",
        boxShadow:
          "inset 0 1px 0 rgba(255, 255, 255, 0.95), inset 0 0 0 1px rgba(255, 255, 255, 0.25), inset 0 -0.125rem 0.375rem rgba(0, 0, 0, 0.2), 0 1px 0 rgba(255, 255, 255, 0.3), 0 0.875rem 2rem rgba(0, 0, 0, 0.45)",
        _before: {
          position: "absolute",
          top: "1px",
          right: "0.375rem",
          left: "0.375rem",
          content: '""',
          h: "1rem",
          bg: "linear-gradient(to bottom, rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0.08))",
          borderRadius: "1.125rem 1.125rem 50% 50% / 1rem 1rem 0.5rem 0.5rem",
          pointerEvents: "none",
        },
        "&[data-shaking]": {
          animation: "buddyBuzz 0.5s linear",
          _motionReduce: { animation: "none" },
        },
      }}
    >
      <Box
        as="span"
        data-buddy-titlebar=""
        css={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: "0.375rem",
          h: "1.875rem",
          px: "0.25rem",
          color: "#ffffff",
          cursor: "grab",
          userSelect: "none",
          textShadow: "0 1px 1px rgba(25, 80, 0, 0.95), 0 0 0.1875rem rgba(25, 80, 0, 0.6)",
        }}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true" className={EMBLEM_CLASS}>
          <defs>
            <radialGradient id={orbId} cx="0.5" cy="0.7" r="0.65">
              <stop offset="0" stopColor="#bfe9ff" />
              <stop offset="0.6" stopColor="#2f8fe0" />
              <stop offset="1" stopColor="#0f4f96" />
            </radialGradient>
          </defs>
          <circle
            cx="10"
            cy="10"
            r="9.2"
            fill={`url(#${orbId})`}
            stroke="#0d457f"
            strokeWidth="0.6"
          />
          <path
            d="M10 5.2c3 0 5 1.7 5 3.8s-2 3.8-5 3.8c-.6 0-1.2-.1-1.7-.2L5.9 14l.6-2.2C5.6 11.1 5 10.1 5 9c0-2.1 2-3.8 5-3.8Z"
            fill="#ffffff"
          />
          <ellipse cx="10" cy="5.4" rx="6.4" ry="3.4" fill="#ffffff" opacity="0.4" />
        </svg>
        <span className={WORDMARK_CLASS}>
          <b>httpjpg</b> messenger
        </span>
        {onMinimize && (
          <button
            type="button"
            data-buddy-minimize=""
            data-tone="amber"
            aria-label="Minimize the messenger"
            onClick={onMinimize}
            className={JELLY_CLASS}
          >
            –
          </button>
        )}
        {onClose && (
          <button
            type="button"
            data-tone="red"
            aria-label="Close the messenger"
            onClick={onClose}
            className={JELLY_CLASS}
          >
            ×
          </button>
        )}
      </Box>
      <Box
        css={{
          position: "relative",
          bg: "#ffffff",
          border: "1px solid #4f8f1c",
          borderRadius: "0.875rem",
          boxShadow: "inset 0 1px 0.1875rem rgba(0, 0, 0, 0.22)",
          overflow: "hidden",
        }}
      >
        <Box
          css={{
            display: "flex",
            alignItems: "center",
            gap: "0.4375rem",
            px: "0.5rem",
            py: "0.375rem",
            bg: "linear-gradient(to bottom, #ffffff, #eef8e2)",
            borderBottom: "1px solid #cfe6b8",
          }}
        >
          <span aria-hidden="true" className={GUEST_CLASS}>
            ☺
          </span>
          <span className={NAME_CLASS}>guest</span>
          <span className={PILL_CLASS}>
            <StatusBubble status="online" small />
            Online ▾
          </span>
        </Box>
        <Box css={{ p: "0.3125rem 0.3125rem 0" }}>
          <span className={GROUP_CLASS}>
            <span>▾ {online ? "Online" : "Offline"}</span>
            <span>(1)</span>
          </span>
          <Box
            data-buddy=""
            data-status={status}
            data-loading={loading || undefined}
            css={{
              display: "grid",
              gridTemplateColumns: "auto 2.25rem 1fr",
              alignItems: "center",
              gap: "0.4375rem",
              mt: "0.25rem",
              px: "0.375rem",
              py: "0.375rem",
              bg: "linear-gradient(to bottom, #fefff9, #eaf7da)",
              border: "1px solid #cfe6b8",
              borderRadius: "0.625rem",
              "&[data-status=offline]": { opacity: 0.6 },
              "&[data-loading]": { opacity: 0.4 },
            }}
          >
            <StatusBubble status={status} />
            <span className={AVATAR_CLASS}>
              {avatarSrc ? (
                <img src={avatarSrc} alt="" className={AVATAR_IMAGE_CLASS} />
              ) : (
                name.slice(0, 1)
              )}
            </span>
            <Box css={{ display: "flex", flexDirection: "column", gap: "0.1875rem", minW: "0" }}>
              <span className={NAME_CLASS}>{name}</span>
              {activity && (
                <span data-buddy-activity="" className={ACTIVITY_CLASS}>
                  {activity.icon && <img src={activity.icon} alt="" className={ICON_CLASS} />}
                  <span className={TRUNCATE_CLASS}>{activity.text}</span>
                  {activity.meta && <span className={SMALL_CLASS}>· {activity.meta}</span>}
                </span>
              )}
              {message && (
                <span data-buddy-message="" className={MESSAGE_CLASS}>
                  {message}
                </span>
              )}
              {!activity && !message && (
                <span className={SMALL_CLASS}>{STATUS_LABELS[status]}</span>
              )}
            </Box>
          </Box>
        </Box>
        <Box
          css={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "0.125rem",
            p: "0.4375rem 0.5rem 0.25rem",
          }}
        >
          <button type="button" onClick={handleBuzz} className={BUZZ_CLASS}>
            ⚡ Buzz!
          </button>
          <output className={NOTE_CLASS}>{buzzed ? `You sent ${name} a buzz!` : ""}</output>
        </Box>
      </Box>
      <span className={FOOTER_CLASS}>{online ? "1 of 1 online" : "0 of 1 online"}</span>
    </Box>
  );
}

interface StatusBubbleProps {
  status: BuddyStatus;
  small?: boolean;
}

function StatusBubble({ status, small = false }: StatusBubbleProps) {
  return (
    <span
      data-buddy-gem={small ? undefined : ""}
      data-status={status}
      className={css({
        position: "relative",
        display: "inline-block",
        flexShrink: 0,
        w: small ? "0.625rem" : "0.875rem",
        h: small ? "0.625rem" : "0.875rem",
        borderRadius: "full",
        boxShadow: "0 1px 1px rgba(0, 0, 0, 0.3)",
        "& circle[data-bubble-body]": { fill: "#3fc94f" },
        "&[data-status=idle] circle[data-bubble-body]": { fill: "#f5a800" },
        "&[data-status=dnd] circle[data-bubble-body]": { fill: "#e3392c" },
        "&[data-status=offline] circle[data-bubble-body]": { fill: "#9aa1a8" },
      })}
    >
      <svg viewBox="0 0 12 12" aria-hidden="true" className={BUBBLE_SVG_CLASS}>
        <circle
          data-bubble-body=""
          cx="6"
          cy="6"
          r="5.6"
          stroke="rgba(0, 0, 0, 0.35)"
          strokeWidth="0.5"
        />
        <ellipse cx="6" cy="3.6" rx="3.8" ry="2.2" fill="#ffffff" opacity="0.45" />
        <path
          d={GLYPHS[status]}
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {!small && <span className={css({ srOnly: true })}>{STATUS_LABELS[status]}</span>}
    </span>
  );
}

const STATUS_LABELS: Record<BuddyStatus, string> = {
  online: "Online",
  idle: "Away",
  dnd: "Busy",
  offline: "Offline",
};

const GLYPHS: Record<BuddyStatus, string> = {
  online: "M3.6 6.2 5.3 7.9 8.5 4.3",
  idle: "M6 3.6V6.2L7.7 7.3",
  dnd: "M3.6 6H8.4",
  offline: "M4.2 4.2 7.8 7.8M7.8 4.2 4.2 7.8",
};

const SKIN_FONT = 'Tahoma, Verdana, "Segoe UI", sans-serif';

const EMBLEM_CLASS = css({
  position: "relative",
  display: "block",
  flexShrink: 0,
  w: "1.25rem",
  h: "1.25rem",
  filter: "drop-shadow(0 1px 1px rgba(0, 0, 0, 0.35))",
});

const WORDMARK_CLASS = css({
  flex: "1",
  minW: "0",
  fontSize: "0.75rem",
  letterSpacing: "0.01em",
  whiteSpace: "nowrap",
  "& b": { fontWeight: "bold", fontStyle: "italic" },
});

const JELLY_CLASS = css({
  display: "grid",
  flexShrink: 0,
  placeItems: "center",
  w: "1.0625rem",
  h: "1.0625rem",
  p: "0",
  color: "#ffffff",
  fontFamily: SKIN_FONT,
  fontSize: "0.6875rem",
  fontWeight: "bold",
  lineHeight: "1",
  border: "1px solid rgba(0, 0, 0, 0.35)",
  borderRadius: "full",
  boxShadow: "inset 0 1px 1px rgba(255, 255, 255, 0.85), 0 1px 1px rgba(0, 0, 0, 0.25)",
  cursor: "pointer",
  textShadow: "0 1px 0 rgba(0, 0, 0, 0.35)",
  "&[data-tone=amber]": {
    bg: "radial-gradient(circle at 50% 25%, #fff2c4 0%, #ffbb1c 55%, #c97c00 100%)",
  },
  "&[data-tone=red]": {
    bg: "radial-gradient(circle at 50% 25%, #ffd0c4 0%, #f2472f 55%, #a81c0c 100%)",
  },
  _hover: { filter: "brightness(1.08)" },
  _active: { filter: "brightness(0.9)" },
  _focusVisible: { outline: "2px solid #ffffff", outlineOffset: "1px" },
});

const GUEST_CLASS = css({
  display: "grid",
  flexShrink: 0,
  placeItems: "center",
  w: "1.375rem",
  h: "1.375rem",
  color: "#2c5f8f",
  fontSize: "0.875rem",
  bg: "linear-gradient(to bottom, #eef8ff, #a9d3f5)",
  border: "1px solid #6c9cc7",
  borderRadius: "0.375rem",
  boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.9)",
});

const PILL_CLASS = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "0.25rem",
  ml: "auto",
  px: "0.375rem",
  py: "0.0625rem",
  color: "#3b4a2e",
  fontSize: "0.5625rem",
  bg: "linear-gradient(to bottom, #ffffff, #e3eadc)",
  border: "1px solid #b9c9a9",
  borderRadius: "full",
});

const GROUP_CLASS = css({
  display: "flex",
  justifyContent: "space-between",
  px: "0.5rem",
  py: "0.125rem",
  color: "#2f5a12",
  fontSize: "0.625rem",
  fontWeight: "bold",
  bg: "linear-gradient(to bottom, #f6fbef, #d6ebbf)",
  border: "1px solid #b6d699",
  borderRadius: "full",
  textShadow: "0 1px 0 #ffffff",
});

const NAME_CLASS = css({ fontSize: "0.6875rem", fontWeight: "bold", lineHeight: "1.1" });

const SMALL_CLASS = css({
  flexShrink: 0,
  color: "#6b7563",
  fontSize: "0.5625rem",
  lineHeight: "1.2",
});

const TRUNCATE_CLASS = css({
  minW: "0",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  overflow: "hidden",
});

const ACTIVITY_CLASS = css({
  display: "flex",
  alignItems: "center",
  gap: "0.25rem",
  minW: "0",
  color: "#2f3a26",
  fontSize: "0.625rem",
});

const MESSAGE_CLASS = css({
  color: "#6b7563",
  fontSize: "0.625rem",
  fontStyle: "italic",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  overflow: "hidden",
});

const ICON_CLASS = css({
  flexShrink: 0,
  w: "0.75rem",
  h: "0.75rem",
  borderRadius: "0.125rem",
  imageRendering: "pixelated",
});

const AVATAR_CLASS = css({
  display: "grid",
  placeItems: "center",
  w: "2.25rem",
  h: "2.25rem",
  color: "#ffffff",
  fontSize: "0.875rem",
  fontWeight: "bold",
  textTransform: "uppercase",
  bg: "linear-gradient(to bottom, #b6e86f, #4f9a16)",
  border: "2px solid #ffffff",
  borderRadius: "0.5rem",
  boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.25), 0 1px 3px rgba(0, 0, 0, 0.3)",
  overflow: "hidden",
});

const AVATAR_IMAGE_CLASS = css({ display: "block", w: "full", h: "full", objectFit: "cover" });

const BUBBLE_SVG_CLASS = css({ display: "block", w: "full", h: "full" });

const BUZZ_CLASS = css({
  px: "0.875rem",
  py: "0.25rem",
  color: "#ffffff",
  fontFamily: SKIN_FONT,
  fontSize: "0.6875rem",
  fontWeight: "bold",
  bg: "linear-gradient(to bottom, #9be0ff 0%, #45adf2 48%, #1d86d6 52%, #4fb6f6 100%)",
  border: "1px solid #13609e",
  borderRadius: "full",
  boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.7), 0 1px 2px rgba(0, 0, 0, 0.25)",
  cursor: "pointer",
  textShadow: "0 -1px 0 rgba(0, 0, 0, 0.3)",
  _hover: { filter: "brightness(1.06)" },
  _active: { filter: "brightness(0.9)" },
  _focusVisible: { outline: "2px solid #13609e", outlineOffset: "2px" },
});

const NOTE_CLASS = css({
  display: "block",
  minH: "0.75rem",
  color: "#6b7563",
  fontSize: "0.5625rem",
  fontStyle: "italic",
  textAlign: "center",
});

const FOOTER_CLASS = css({
  display: "block",
  px: "0.5rem",
  pt: "0.25rem",
  color: "#ffffff",
  fontSize: "0.5625rem",
  fontWeight: "bold",
  textShadow: "0 1px 1px rgba(20, 70, 0, 0.7)",
});
