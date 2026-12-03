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
}

export function BuddyList({
  name,
  avatarSrc,
  status,
  message,
  activity,
  loading = false,
}: BuddyListProps) {
  const online = status !== "offline";
  return (
    <Box data-buddy-list="" css={{ color: "#1a1a1a", bg: "#ffffff" }}>
      <Box
        css={{
          display: "flex",
          alignItems: "center",
          gap: "0.375rem",
          px: "0.5rem",
          py: "0.375rem",
          bg: "linear-gradient(to bottom, #f7f7f7, #e6e6e6)",
          borderBottom: "1px solid #c9c9c9",
        }}
      >
        <span aria-hidden="true" className={GUEST_CLASS}>
          ☺
        </span>
        <Box css={{ display: "flex", flexDirection: "column", gap: "0.125rem", minW: "0" }}>
          <span className={NAME_CLASS}>guest</span>
          <span className={SMALL_CLASS}>
            <span data-status="online" className={GEM_CLASS} /> Available ▾
          </span>
        </Box>
      </Box>
      <Box
        css={{
          display: "flex",
          justifyContent: "space-between",
          px: "0.5rem",
          py: "0.1875rem",
          color: "#4a4a4a",
          fontSize: "0.5625rem",
          fontWeight: "bold",
          bg: "linear-gradient(to bottom, #e9edf3, #d3dae4)",
          borderBottom: "1px solid #b9c2cf",
        }}
      >
        <span>▾ Buddies</span>
        <span>{online ? "1/1" : "0/1"}</span>
      </Box>
      <Box
        data-buddy=""
        data-status={status}
        data-loading={loading || undefined}
        css={{
          display: "grid",
          gridTemplateColumns: "2rem 1fr auto",
          alignItems: "center",
          gap: "0.5rem",
          px: "0.5rem",
          py: "0.5rem",
          "&[data-status=offline]": { opacity: 0.55 },
          "&[data-loading]": { opacity: 0.4 },
        }}
      >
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
          {!activity && !message && <span className={SMALL_CLASS}>{STATUS_LABELS[status]}</span>}
        </Box>
        <span data-buddy-gem="" data-status={status} className={GEM_CLASS}>
          <span className={css({ srOnly: true })}>{STATUS_LABELS[status]}</span>
        </span>
      </Box>
    </Box>
  );
}

const STATUS_LABELS: Record<BuddyStatus, string> = {
  online: "Available",
  idle: "Away",
  dnd: "Busy",
  offline: "Offline",
};

const NAME_CLASS = css({ fontSize: "0.6875rem", fontWeight: "bold", lineHeight: "1.1" });

const SMALL_CLASS = css({
  flexShrink: 0,
  color: "#6b6b6b",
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
  color: "#2f2f2f",
  fontSize: "0.625rem",
});

const MESSAGE_CLASS = css({
  color: "#6b6b6b",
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

const GUEST_CLASS = css({
  display: "grid",
  placeItems: "center",
  w: "1.5rem",
  h: "1.5rem",
  color: "#6b7a8f",
  fontSize: "1rem",
  bg: "linear-gradient(to bottom, #f4f6f9, #d5dbe3)",
  border: "1px solid #a9b2be",
  borderRadius: "0.25rem",
});

const AVATAR_CLASS = css({
  display: "grid",
  placeItems: "center",
  w: "2rem",
  h: "2rem",
  color: "#ffffff",
  fontSize: "0.875rem",
  fontWeight: "bold",
  textTransform: "uppercase",
  bg: "linear-gradient(to bottom, #8fb6e3, #4f78ad)",
  border: "1px solid rgba(0, 0, 0, 0.35)",
  borderRadius: "0.3125rem",
  boxShadow: "0 1px 2px rgba(0, 0, 0, 0.25)",
  overflow: "hidden",
});

const AVATAR_IMAGE_CLASS = css({ display: "block", w: "full", h: "full", objectFit: "cover" });

const GEM_CLASS = css({
  display: "inline-block",
  flexShrink: 0,
  w: "0.625rem",
  h: "0.625rem",
  verticalAlign: "-0.0625rem",
  bg: "radial-gradient(circle at 50% 30%, #c8f5c0 0%, #3fc94f 45%, #1f8a2c 100%)",
  borderRadius: "full",
  boxShadow: "inset 0 0 0 0.5px rgba(0, 0, 0, 0.35), 0 1px 1px rgba(0, 0, 0, 0.2)",
  "&[data-status=idle]": {
    bg: "radial-gradient(circle at 50% 30%, #fff1b8 0%, #f5b700 45%, #a87500 100%)",
  },
  "&[data-status=dnd]": {
    bg: "radial-gradient(circle at 50% 30%, #ffc2bd 0%, #e8453c 45%, #9c1f18 100%)",
  },
  "&[data-status=offline]": {
    bg: "radial-gradient(circle at 50% 30%, #f1f2f3 0%, #b9bec4 45%, #7d838a 100%)",
  },
});
