"use client";

import { useId } from "react";
import { css } from "styled-system/css";

import { useClientNow } from "../../lib/use-client-now";
import { Box } from "../box/box";
import { Throbber } from "../throbber/throbber";
import { TweetBird } from "../tweet-bird/tweet-bird";
import { formatFollowers, tweetSegments, tweetTime } from "./lib";

export interface TweetTimelinePost {
  id: string;
  text: string;
  href: string;
  createdAt?: string | null;
  unread?: boolean;
  quote?: boolean;
  media?: boolean;
}

export interface TweetTimelineProps {
  name: string;
  /** Left out while the profile is unknown: no `@handle` and no Follow link then. */
  handle?: string;
  profileHref?: string;
  avatarSrc?: string | null;
  followers?: number | null;
  posts: TweetTimelinePost[];
  loading?: boolean;
  onPostOpen?: (post: TweetTimelinePost) => void;
  onProfileOpen?: () => void;
  onMinimize?: () => void;
  onClose?: () => void;
}

export function TweetTimeline({
  name,
  handle,
  profileHref,
  avatarSrc,
  followers,
  posts,
  loading = false,
  onPostOpen,
  onProfileOpen,
  onMinimize,
  onClose,
}: TweetTimelineProps) {
  const now = useClientNow();
  const unread = posts.filter((post) => post.unread).length;
  const shadowId = `${useId().replace(/[^\w-]/g, "")}-perch`;

  return (
    <Box
      data-tweet-timeline=""
      css={{
        position: "relative",
        pt: "3.19rem",
        pb: "1.28rem",
        fontFamily: WINDOW_FONT,
        filter: "drop-shadow(0 0.75rem 1.25rem rgba(0, 0, 0, 0.35))",
      }}
    >
      <svg data-tweet-perch="" viewBox="0 0 128 66" aria-hidden="true" className={PERCH_CLASS}>
        <defs>
          <radialGradient id={shadowId} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#00204d" stopOpacity="0.5" />
            <stop offset="1" stopColor="#00204d" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`${shadowId}-glass`}>
            <rect x="0" y="58" width="128" height="8" />
          </clipPath>
        </defs>
        <ellipse
          cx="70"
          cy="59"
          rx="25"
          ry="3.2"
          fill={`url(#${shadowId})`}
          clipPath={`url(#${shadowId}-glass)`}
        />
        <TweetBird chirping={unread > 0} />
      </svg>

      <div data-tweet-bubble="" className={BUBBLE_CLASS}>
        <span data-tweet-titlebar="" className={TITLEBAR_CLASS}>
          {onClose && (
            <button
              type="button"
              data-tweet-close=""
              data-tone="red"
              aria-label="Close the tweets window"
              onClick={onClose}
              className={JELLY_CLASS}
            >
              ×
            </button>
          )}
          {onMinimize && (
            <button
              type="button"
              data-tweet-minimize=""
              data-tone="amber"
              aria-label="Minimize the tweets window"
              onClick={onMinimize}
              className={JELLY_CLASS}
            >
              –
            </button>
          )}
          <span className={WORDMARK_CLASS}>
            <b>httpjpg</b> tweets
          </span>
        </span>

        <header className={PROFILE_CLASS}>
          <Avatar src={avatarSrc} size="lg" />
          <span className={IDENTITY_CLASS}>
            <span className={NAME_CLASS}>{name}</span>
            {handle && <span className={HANDLE_CLASS}>@{handle}</span>}
            {typeof followers === "number" && (
              <span className={FOLLOWERS_CLASS}>{formatFollowers(followers)}</span>
            )}
          </span>
          {profileHref && (
            <a
              href={profileHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={handle ? `Follow @${handle} on X` : "Follow on X"}
              onClick={onProfileOpen}
              className={FOLLOW_CLASS}
            >
              Follow
            </a>
          )}
        </header>

        <div className={PAPER_CLASS}>
          <ol
            data-tweet-list=""
            aria-label={handle ? `Posts by @${handle}` : "Posts"}
            className={LIST_CLASS}
          >
            {posts.map((post) => {
              const time = tweetTime(post.createdAt, now);
              return (
                <li key={post.id}>
                  <a
                    href={post.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-tweet=""
                    data-unread={post.unread || undefined}
                    onClick={() => onPostOpen?.(post)}
                    className={ROW_CLASS}
                  >
                    <span aria-hidden="true" className={DOT_CLASS} />
                    <Avatar src={avatarSrc} size="sm" />
                    <span className={BODY_CLASS}>
                      <span className={META_CLASS}>
                        <b className={ROW_NAME_CLASS}>{name}</b>
                        {handle && (
                          <span data-tone="" className={ROW_HANDLE_CLASS}>
                            @{handle}
                          </span>
                        )}
                        {time && post.createdAt && (
                          <time data-tone="" dateTime={post.createdAt} className={TIME_CLASS}>
                            {time}
                          </time>
                        )}
                      </span>
                      <span className={TEXT_CLASS}>
                        {post.unread && <span className={css({ srOnly: true })}>Unread: </span>}
                        {tweetSegments(post.text).map((segment, index) =>
                          segment.kind === "text" ? (
                            segment.value
                          ) : (
                            <span key={index} data-token={segment.kind} className={TOKEN_CLASS}>
                              {segment.value}
                            </span>
                          ),
                        )}
                      </span>
                      {(post.quote || post.media) && (
                        <span data-tone="" className={MARKS_CLASS}>
                          {post.quote && <span>❝ quote</span>}
                          {post.media && <span>▣ media</span>}
                        </span>
                      )}
                    </span>
                  </a>
                </li>
              );
            })}
            {posts.length === 0 && (
              <li className={EMPTY_CLASS}>
                {loading ? (
                  <>
                    <Throbber size="sm" />
                    Loading posts…
                  </>
                ) : (
                  "No posts to show."
                )}
              </li>
            )}
          </ol>
        </div>

        <footer className={STATUS_CLASS}>
          {posts.length > 0
            ? `${posts.length} ${posts.length === 1 ? "post" : "posts"}${unread > 0 ? ` · ${unread} unread` : ""}`
            : loading
              ? "Updating…"
              : "Nothing new"}
        </footer>
      </div>

      <svg data-tweet-tail="" viewBox="0 0 34 18" aria-hidden="true" className={TAIL_CLASS}>
        <path d={TAIL} fill={GLASS_FOOT} />
        <path d={TAIL_EDGE} fill="none" stroke={GLASS_EDGE} strokeWidth="0.78" />
      </svg>
    </Box>
  );
}

function Avatar({ src, size }: { src?: string | null; size: "sm" | "lg" }) {
  return (
    <span data-size={size} className={AVATAR_CLASS}>
      {src ? (
        <img src={src} alt="" draggable={false} className={AVATAR_IMAGE_CLASS} />
      ) : (
        <span aria-hidden="true">☺</span>
      )}
    </span>
  );
}

const PERCH_CLASS = css({
  position: "absolute",
  top: "0",
  right: "2rem",
  zIndex: "1",
  display: "block",
  w: "7.04rem",
  h: "3.63rem",
  filter: "drop-shadow(0 0.125rem 0.125rem rgba(0, 20, 60, 0.3))",
  pointerEvents: "none",
  overflow: "visible",
});

const BUBBLE_CLASS = css({
  position: "relative",
  display: "flex",
  flexDirection: "column",
  p: "0 0.375rem",
  color: "#ffffff",
  fontSize: "0.6875rem",
  lineHeight: "1.25",
  bg: "radial-gradient(ellipse 40% 2.5rem at 62% 100%, rgba(230, 251, 255, 0.85), rgba(230, 251, 255, 0)), linear-gradient(to bottom, #0d5cb8 0%, #2a8ae2 45%, #8fd8ff 100%)",
  border: "1px solid #0a4a96",
  borderRadius: "1.25rem",
  boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.6), inset 0 0 0 1px rgba(255, 255, 255, 0.18)",
  _before: {
    position: "absolute",
    top: "1px",
    right: "0.625rem",
    left: "0.625rem",
    content: '""',
    h: "1.25rem",
    bg: "linear-gradient(to bottom, rgba(255, 255, 255, 0.82), rgba(255, 255, 255, 0.1))",
    borderRadius: "1.125rem 1.125rem 50% 50% / 1rem 1rem 0.5rem 0.5rem",
    pointerEvents: "none",
  },
});

const TITLEBAR_CLASS = css({
  position: "relative",
  display: "flex",
  alignItems: "center",
  gap: "0.3125rem",
  h: "1.875rem",
  px: "0.25rem",
  cursor: "grab",
  userSelect: "none",
  textShadow: "0 1px 1px rgba(0, 32, 90, 0.95), 0 0 0.1875rem rgba(0, 32, 90, 0.6)",
});

const JELLY_CLASS = css({
  display: "grid",
  flexShrink: 0,
  placeItems: "center",
  w: "1.0625rem",
  h: "1.0625rem",
  p: "0",
  color: "#ffffff",
  fontFamily: "inherit",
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

const WORDMARK_CLASS = css({
  minW: "0",
  ml: "0.125rem",
  fontSize: "0.75rem",
  letterSpacing: "0.01em",
  whiteSpace: "nowrap",
  "& b": { fontWeight: "bold", fontStyle: "italic" },
});

const PROFILE_CLASS = css({
  position: "relative",
  display: "grid",
  gridTemplateColumns: "auto 1fr auto",
  alignItems: "center",
  gap: "0.5rem",
  px: "0.25rem",
  pt: "0.125rem",
  pb: "0.5rem",
  textShadow: "0 1px 1px rgba(0, 32, 90, 0.85)",
});

const IDENTITY_CLASS = css({
  display: "flex",
  flexDirection: "column",
  gap: "0.1875rem",
  minW: "0",
  "& > span": { textOverflow: "ellipsis", whiteSpace: "nowrap", overflow: "hidden" },
});

const NAME_CLASS = css({ color: "#ffffff", fontSize: "0.8125rem", fontWeight: "bold" });

const HANDLE_CLASS = css({ color: "#dcefff", fontSize: "0.625rem" });

const FOLLOWERS_CLASS = css({ color: "#bcdcfb", fontSize: "0.5625rem" });

const FOLLOW_CLASS = css({
  display: "inline-flex",
  alignItems: "center",
  h: "1.25rem",
  px: "0.75rem",
  color: "#0b4ea3",
  fontSize: "0.625rem",
  fontWeight: "bold",
  textDecoration: "none",
  bg: "linear-gradient(to bottom, #ffffff 0%, #f1f6fc 46%, #d9e7f6 54%, #f6faff 100%)",
  border: "1px solid #0a4a96",
  borderRadius: "full",
  boxShadow: "inset 0 1px 0 #ffffff, 0 1px 0.125rem rgba(0, 20, 60, 0.45)",
  cursor: "pointer",
  textShadow: "0 1px 0 rgba(255, 255, 255, 0.9)",
  _hover: { filter: "brightness(1.04)" },
  _active: { bg: "linear-gradient(to bottom, #e6eef8 0%, #d3e1f2 46%, #bcd1ea 54%, #dbe7f5 100%)" },
  _focusVisible: { outline: "2px solid #ffffff", outlineOffset: "1px" },
});

const PAPER_CLASS = css({
  position: "relative",
  color: "#1a1a1a",
  bg: "#ffffff",
  border: "1px solid #0a4a96",
  borderRadius: "0.875rem",
  boxShadow: "0 1px 0 rgba(255, 255, 255, 0.35)",
  overflow: "hidden",
  textShadow: "none",
  _after: {
    position: "absolute",
    inset: "0",
    content: '""',
    borderRadius: "inherit",
    boxShadow: "inset 0 1px 0.1875rem rgba(0, 0, 0, 0.3)",
    pointerEvents: "none",
  },
});

const LIST_CLASS = css({
  maxH: "19rem",
  m: "0",
  p: "0",
  bg: "#ffffff",
  listStyle: "none",
  overflowY: "auto",
  overscrollBehavior: "contain",
  "& > li:nth-child(even) > a": { bg: "#f1f5fb" },
  "&::-webkit-scrollbar": { w: "0.6875rem" },
  "&::-webkit-scrollbar-track": {
    bg: "linear-gradient(to right, #d9d9d9, #f4f4f4 40%, #ffffff)",
    borderLeft: "1px solid #c4c4c4",
  },
  "&::-webkit-scrollbar-thumb": {
    bg: "linear-gradient(to right, #2c6bcc 0%, #6fb0ff 34%, #b2d9ff 46%, #5297ec 70%, #2a66c4 100%)",
    border: "1px solid #1d52a3",
    borderRadius: "full",
  },
  "@supports not selector(::-webkit-scrollbar)": { scrollbarColor: "#4f93ea #f2f2f2" },
});

const ROW_CLASS = css({
  display: "grid",
  gridTemplateColumns: "0.4375rem auto 1fr",
  alignItems: "start",
  gap: "0.4375rem",
  px: "0.5rem",
  py: "0.5rem",
  color: "#1a1a1a",
  textDecoration: "none",
  bg: "#ffffff",
  borderBottom: "1px solid #e1e6ec",
  outline: "none",
  "&:hover, &:focus-visible": {
    color: "#ffffff",
    bg: "linear-gradient(to bottom, #6fa0e8 0%, #4680da 50%, #3069cd 100%) !important",
    borderBottomColor: "#2a5db8",
    boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.22)",
    textShadow: "0 -1px 0 rgba(0, 0, 0, 0.25)",
    "& [data-tone], & [data-token]": { color: "rgba(255, 255, 255, 0.88)" },
  },
});

const DOT_CLASS = css({
  alignSelf: "center",
  w: "0.4375rem",
  h: "0.4375rem",
  opacity: 0,
  bg: "radial-gradient(circle at 35% 30%, #c6e4ff 0%, #4b9cf0 55%, #1d5fc2 100%)",
  borderRadius: "full",
  boxShadow: "0 0 0 1px rgba(16, 70, 150, 0.45)",
  transition: "opacity 0.6s ease",
  "[data-unread] > &": { opacity: 1 },
  "[data-tweet]:hover > &, [data-tweet]:focus-visible > &": {
    boxShadow: "0 0 0 1px rgba(255, 255, 255, 0.7)",
  },
});

const AVATAR_CLASS = css({
  position: "relative",
  display: "grid",
  flexShrink: 0,
  placeItems: "center",
  color: "#8a929c",
  bg: "#dfe4ea",
  border: "2px solid #ffffff",
  borderRadius: "0.3125rem",
  boxShadow: "0 1px 2px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(0, 0, 0, 0.12)",
  overflow: "hidden",
  "&[data-size=lg]": { w: "2.75rem", h: "2.75rem", fontSize: "1.25rem" },
  "&[data-size=sm]": { w: "2rem", h: "2rem", fontSize: "0.875rem" },
  _after: {
    position: "absolute",
    inset: "0",
    content: '""',
    bg: "linear-gradient(to bottom, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.08) 48%, rgba(255, 255, 255, 0) 52%)",
    pointerEvents: "none",
  },
});

const AVATAR_IMAGE_CLASS = css({
  display: "block",
  w: "full",
  h: "full",
  objectFit: "cover",
});

const BODY_CLASS = css({ display: "flex", flexDirection: "column", gap: "0.1875rem", minW: "0" });

const META_CLASS = css({ display: "flex", alignItems: "baseline", gap: "0.25rem", minW: "0" });

const ROW_NAME_CLASS = css({ flexShrink: 0, fontSize: "0.6875rem" });

const ROW_HANDLE_CLASS = css({
  minW: "0",
  color: "#6b7480",
  fontSize: "0.5625rem",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  overflow: "hidden",
});

const TIME_CLASS = css({
  flexShrink: 0,
  ml: "auto",
  color: "#6b7480",
  fontSize: "0.5625rem",
});

const TEXT_CLASS = css({
  fontSize: "0.6875rem",
  lineHeight: "1.4",
  overflowWrap: "anywhere",
});

const TOKEN_CLASS = css({ color: "#1f5fc4" });

const MARKS_CLASS = css({
  display: "flex",
  gap: "0.5rem",
  color: "#6b7480",
  fontSize: "0.5625rem",
});

const EMPTY_CLASS = css({
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  gap: "0.375rem",
  py: "1.5rem",
  color: "#6b7480",
});

const STATUS_CLASS = css({
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  h: "1.5rem",
  px: "0.5rem",
  color: "#08386e",
  fontSize: "0.5625rem",
  textShadow: "0 1px 0 rgba(255, 255, 255, 0.6)",
});

const TAIL_CLASS = css({
  position: "absolute",
  bottom: "0",
  left: "1.75rem",
  display: "block",
  w: "2.72rem",
  h: "1.44rem",
  overflow: "visible",
});

const WINDOW_FONT =
  '"Lucida Grande", "Lucida Sans Unicode", "Helvetica Neue", Helvetica, Arial, sans-serif';
const GLASS_FOOT = "#8fd8ff";
const GLASS_EDGE = "#0a4a96";
const TAIL = "M33 0V2C28 8.5 16 14 1 17C8 12 11 7 11.4 2V0Z";
const TAIL_EDGE = "M33 2C28 8.5 16 14 1 17C8 12 11 7 11.4 2";
