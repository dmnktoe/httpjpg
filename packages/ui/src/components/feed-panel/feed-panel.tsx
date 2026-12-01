"use client";

import { useEffect, useState } from "react";
import { css } from "styled-system/css";
import type { SystemStyleObject } from "styled-system/types";

import { Box } from "../box/box";
import { Link } from "../link/link";
import { FeedPanelBar } from "./feed-panel-bar";

export interface FeedPanelImage {
  id: string;
  src: string;
  srcSet?: string;
  alt: string;
  /** `contain` shows the whole image with bars in the page colour. @default "cover" */
  fit?: "cover" | "contain";
}

export interface FeedPanelItem {
  id: string;
  images: FeedPanelImage[];
  caption?: string;
}

export interface FeedPanelProps {
  /** Newest first. */
  items: FeedPanelItem[];
  href: string;
  /** @default "feed" */
  label?: string;
  /** Milliseconds each image stays. @default 4000 */
  interval?: number;
  sizes?: string;
  /** Red light: the caller hides the panel. Without it the light is decoration. */
  onClose?: () => void;
  /** Yellow light: the caller minimizes the window elsewhere (into a dock) instead of rolling it up. */
  onMinimize?: () => void;
  /** Yellow light without `onMinimize`: rolled up to its bars. Pass it to own the state. */
  rolledUp?: boolean;
  onRollUpChange?: (rolledUp: boolean) => void;
  /** Green light: the caller sizes the window. Without it the light is decoration. */
  zoomed?: boolean;
  onZoomChange?: (zoomed: boolean) => void;
  /** The picture in view, whenever it changes. */
  onImageChange?: (image: FeedPanelImage) => void;
  css?: SystemStyleObject;
}

interface PanelPosition {
  post: number;
  image: number;
}

interface PanelState extends PanelPosition {
  previous: PanelPosition | null;
}

const TRANSITION_MS = 600;

const FIT_CLASS = {
  cover: css({ display: "block", w: "full", h: "full", objectFit: "cover" }),
  contain: css({ display: "block", w: "full", h: "full", objectFit: "contain" }),
} as const;

const SLIDING_CLASS = css({ transition: "transform 0.6s ease-in-out" });

const WINDOW_FONT =
  '"Lucida Grande", "Lucida Sans Unicode", "Helvetica Neue", Helvetica, Arial, sans-serif';

export function FeedPanel({
  items,
  href,
  label = "feed",
  interval = 4000,
  sizes = "(min-width: 768px) 224px, 100vw",
  onClose,
  onMinimize,
  rolledUp: rolledUpProp,
  onRollUpChange,
  zoomed = false,
  onZoomChange,
  onImageChange,
  css: cssProp,
}: FeedPanelProps) {
  const [state, setState] = useState<PanelState>({ post: 0, image: 0, previous: null });
  const [paused, setPaused] = useState(false);
  // Once a visitor steps with the arrows, the panel stops stepping on its own.
  const [held, setHeld] = useState(false);
  const [ownRolledUp, setOwnRolledUp] = useState(false);
  const rolledUp = rolledUpProp ?? ownRolledUp;
  const total = items.length;
  const post = total ? state.post % total : 0;
  const imageCount = items[post]?.images.length ?? 0;
  const image = imageCount ? Math.min(state.image, imageCount - 1) : 0;
  const previous = state.previous && state.previous.post < total ? state.previous : null;
  const hasSteps = total > 1 || imageCount > 1;
  const shown = items[post]?.images[image];

  useEffect(() => {
    if (!hasSteps || paused || held || rolledUp || prefersReducedMotion()) {
      return;
    }
    const timer = window.setInterval(
      () => setState((current) => nextState(current, items)),
      interval,
    );
    return () => window.clearInterval(timer);
  }, [hasSteps, paused, held, rolledUp, interval, items]);

  useEffect(() => {
    if (shown) {
      onImageChange?.(shown);
    }
  }, [shown, onImageChange]);

  useEffect(() => {
    if (!state.previous) {
      return;
    }
    const timer = window.setTimeout(
      () => setState((current) => ({ ...current, previous: null })),
      TRANSITION_MS,
    );
    return () => window.clearTimeout(timer);
  }, [state.previous]);

  if (!total) {
    return null;
  }

  const caption = items[post]?.caption;

  const step = (move: typeof nextState) => {
    setHeld(true);
    setState((current) => move(current, items));
  };

  const toggleRollUp = () => {
    setOwnRolledUp(!rolledUp);
    onRollUpChange?.(!rolledUp);
  };

  return (
    <Box
      data-feed-panel-window=""
      data-rolled-up={rolledUp || undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      css={{
        display: "flex",
        flexDirection: "column",
        w: "full",
        overflow: "hidden",
        color: "#1a1a1a",
        fontFamily: WINDOW_FONT,
        fontSize: "0.6875rem",
        lineHeight: "none",
        bg: "#ffffff",
        border: "1px solid rgba(0, 0, 0, 0.45)",
        borderRadius: "0.375rem 0.375rem 0.1875rem 0.1875rem",
        boxShadow: "0 1rem 2.75rem rgba(0, 0, 0, 0.5), 0 0.125rem 0.375rem rgba(0, 0, 0, 0.25)",
        "&:hover [data-window-glyph], &:has(:focus-visible) [data-window-glyph]": { opacity: 1 },
        "&[data-rolled-up] [data-feed-panel-body]": { display: "none" },
        ...cssProp,
      }}
    >
      <FeedPanelBar
        label={label}
        onClose={onClose}
        onMinimize={onMinimize ?? toggleRollUp}
        minimizesToDock={Boolean(onMinimize)}
        rolledUp={rolledUp}
        onZoom={onZoomChange ? () => onZoomChange(!zoomed) : undefined}
        zoomed={zoomed}
        onBack={hasSteps ? () => step(previousState) : undefined}
        onForward={hasSteps ? () => step(nextState) : undefined}
      />
      <Link
        href={href}
        aria-label={`Open the ${label}`}
        draggable={false}
        data-feed-panel-body=""
        css={{
          display: "flex",
          flexDirection: "column",
          color: "inherit",
          textDecoration: "none",
          "&:focus-visible": { outline: "2px solid #5b9dd9", outlineOffset: "-2px" },
        }}
      >
        <Box
          as="span"
          data-feed-panel-stage=""
          css={{
            position: "relative",
            display: "block",
            aspectRatio: "1",
            w: "full",
            overflow: "hidden",
          }}
        >
          {items.map((item, itemIndex) => {
            const isActive = itemIndex === post;
            const isLeaving = previous?.post === itemIndex && !isActive;
            const shown = isActive ? image : isLeaving ? (previous?.image ?? 0) : 0;
            return (
              <Box
                as="span"
                key={item.id}
                data-feed-panel-post=""
                data-active={isActive || undefined}
                className={isActive || isLeaving ? SLIDING_CLASS : undefined}
                css={{ position: "absolute", inset: "0", display: "block" }}
                style={{
                  transform: `translateY(${isActive ? 0 : isLeaving ? -100 : 100}%)`,
                }}
              >
                <Box
                  as="span"
                  data-feed-panel-track=""
                  className={isActive ? SLIDING_CLASS : undefined}
                  css={{ display: "flex", h: "full" }}
                  style={{ transform: `translateX(-${shown * 100}%)` }}
                >
                  {item.images.map((entry) => (
                    <Box as="span" key={entry.id} css={{ flex: "0 0 100%", h: "full" }}>
                      <img
                        src={entry.src}
                        srcSet={entry.srcSet || undefined}
                        sizes={entry.srcSet ? sizes : undefined}
                        alt={entry.alt}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className={FIT_CLASS[entry.fit === "contain" ? "contain" : "cover"]}
                      />
                    </Box>
                  ))}
                </Box>
              </Box>
            );
          })}
          {imageCount > 1 && (
            <Box
              as="span"
              aria-hidden="true"
              data-feed-panel-dots=""
              css={{
                position: "absolute",
                right: "0",
                bottom: "0",
                left: "0",
                display: "flex",
                justifyContent: "center",
                gap: "1",
                pt: "4",
                pb: "2",
                bg: "linear-gradient(to top, rgba(0, 0, 0, 0.45), transparent)",
                pointerEvents: "none",
              }}
            >
              {items[post]?.images.map((entry, entryIndex) => (
                <Box
                  as="span"
                  key={entry.id}
                  data-active={entryIndex === image || undefined}
                  css={{
                    w: "0.375rem",
                    h: "0.375rem",
                    opacity: 0.45,
                    bg: "white",
                    borderRadius: "full",
                    transition: "opacity 0.2s",
                    "&[data-active]": { opacity: 1 },
                  }}
                />
              ))}
            </Box>
          )}
        </Box>
        <Box
          as="span"
          data-feed-panel-status=""
          css={{
            position: "relative",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "1.5",
            h: "1.125rem",
            px: "4",
            color: "#3a3a3a",
            fontSize: "0.625rem",
            whiteSpace: "nowrap",
            bg: "linear-gradient(to bottom, #dcdcdc 0%, #c2c2c2 100%)",
            borderTop: "1px solid #8e8e8e",
            overflow: "hidden",
            textShadow: "0 1px 0 rgba(255, 255, 255, 0.65)",
          }}
        >
          {total > 1 && <span>{`${pad(post + 1)} / ${pad(total)}`}</span>}
          {caption && (
            <Box
              as="span"
              data-feed-panel-caption=""
              css={{ minW: 0, textOverflow: "ellipsis", overflow: "hidden" }}
            >
              {caption}
            </Box>
          )}
          <Box
            as="span"
            aria-hidden="true"
            css={{
              position: "absolute",
              right: "0.1875rem",
              bottom: "0.1875rem",
              w: "0.5625rem",
              h: "0.5625rem",
              bg: "linear-gradient(135deg, transparent 0 40%, #8a8a8a 40% 47%, transparent 47% 60%, #8a8a8a 60% 67%, transparent 67% 80%, #8a8a8a 80% 87%, transparent 87%)",
            }}
          />
        </Box>
      </Link>
    </Box>
  );
}

function nextState(current: PanelState, items: FeedPanelItem[]): PanelState {
  const total = items.length;
  if (!total) {
    return { post: 0, image: 0, previous: null };
  }
  const post = current.post % total;
  const imageCount = items[post]?.images.length ?? 0;
  const image = Math.min(current.image, Math.max(imageCount - 1, 0));
  if (image + 1 < imageCount) {
    return { post, image: image + 1, previous: null };
  }
  if (total === 1) {
    return { post, image: 0, previous: null };
  }
  return { post: (post + 1) % total, image: 0, previous: { post, image } };
}

function previousState(current: PanelState, items: FeedPanelItem[]): PanelState {
  const total = items.length;
  if (!total) {
    return { post: 0, image: 0, previous: null };
  }
  const post = current.post % total;
  const imageCount = items[post]?.images.length ?? 0;
  const image = Math.min(current.image, Math.max(imageCount - 1, 0));
  if (image > 0) {
    return { post, image: image - 1, previous: null };
  }
  if (total === 1) {
    return { post, image: Math.max(imageCount - 1, 0), previous: null };
  }
  const before = (post - 1 + total) % total;
  const last = Math.max((items[before]?.images.length ?? 0) - 1, 0);
  return { post: before, image: last, previous: { post, image } };
}

function prefersReducedMotion(): boolean {
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}
