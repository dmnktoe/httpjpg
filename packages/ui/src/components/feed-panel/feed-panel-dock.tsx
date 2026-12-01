import { css } from "styled-system/css";
import type { SystemStyleObject } from "styled-system/types";

import { Box } from "../box/box";
import type { FeedPanelImage } from "./feed-panel";

export interface FeedPanelDockProps {
  onOpen: () => void;
  /** The picture the window shows, drawn in its miniature. */
  image?: FeedPanelImage;
  /** @default "feed" */
  label?: string;
  /** Leaves the slot empty while the window pours in or out of it. */
  empty?: boolean;
  /** The window's own `sizes`, so the miniature reuses the rendition it already loaded. */
  sizes?: string;
  css?: SystemStyleObject;
}

const WINDOW_FONT =
  '"Lucida Grande", "Lucida Sans Unicode", "Helvetica Neue", Helvetica, Arial, sans-serif';

/** A Snow Leopard dock shelf holding the minimized window: miniature, reflection and indicator light. */
export function FeedPanelDock({
  onOpen,
  image,
  label = "feed",
  empty = false,
  sizes = "(min-width: 768px) 224px, 100vw",
  css: cssProp,
}: FeedPanelDockProps) {
  return (
    <Box
      as="button"
      type="button"
      onClick={onOpen}
      aria-label={`Open the ${label} window again`}
      data-feed-panel-dock=""
      data-empty={empty || undefined}
      css={{
        position: "relative",
        display: "block",
        w: "7.5rem",
        h: "3rem",
        p: "0",
        fontFamily: WINDOW_FONT,
        lineHeight: "none",
        bg: "transparent",
        border: "none",
        cursor: "pointer",
        "&:focus-visible": {
          outline: "2px solid #5b9dd9",
          outlineOffset: "2px",
          borderRadius: "0.375rem",
        },
        // Snow Leopard's magnification; only while hovered does it reach the page actions' row.
        "&:hover [data-dock-tile], &:focus-visible [data-dock-tile], &:hover [data-dock-reflection], &:focus-visible [data-dock-reflection]":
          { transform: "translateX(-50%) scale(1.3)" },
        "&:hover [data-dock-label], &:focus-visible [data-dock-label]": { opacity: 1 },
        "&:active [data-dock-tile]": { filter: "brightness(0.7)" },
        "&[data-empty] [data-dock-tile], &[data-empty] [data-dock-reflection], &[data-empty] [data-dock-label]":
          { opacity: 0, transition: "none" },
        _motionReduce: { "& [data-dock-tile], & [data-dock-reflection]": { transition: "none" } },
        ...cssProp,
      }}
    >
      <Box
        as="span"
        aria-hidden="true"
        data-dock-shelf=""
        css={{
          position: "absolute",
          right: "0",
          bottom: "0",
          left: "0",
          h: "1rem",
          animation: "fadeInUp 0.25s ease-out",
        }}
      >
        <Box
          as="span"
          css={{
            position: "absolute",
            inset: "0",
            bg: "linear-gradient(to bottom, rgba(255, 255, 255, 0.55) 0%, rgba(214, 221, 231, 0.7) 45%, rgba(160, 170, 186, 0.8) 100%)",
            borderTop: "1px solid rgba(255, 255, 255, 0.95)",
            boxShadow: "inset 0 1px 0 rgba(120, 130, 146, 0.35)",
            backdropFilter: "blur(6px)",
            clipPath: "polygon(8% 0, 92% 0, 100% 100%, 0 100%)",
          }}
        />
        <Box
          as="span"
          css={{
            position: "absolute",
            right: "0",
            bottom: "0",
            left: "0",
            h: "0.1875rem",
            bg: "linear-gradient(to bottom, #ffffff 0%, #d4d9e1 45%, #8e97a4 100%)",
          }}
        />
      </Box>
      <Box
        as="span"
        aria-hidden="true"
        data-dock-reflection=""
        css={{
          position: "absolute",
          bottom: "0.1875rem",
          left: "50%",
          w: "1.875rem",
          h: "0.25rem",
          opacity: 0.45,
          transform: "translateX(-50%)",
          transformOrigin: "50% 0",
          transition: "transform 0.15s ease-out, opacity 0.12s",
          pointerEvents: "none",
          overflow: "hidden",
          maskImage: "linear-gradient(to bottom, black, transparent)",
        }}
      >
        <Box as="span" css={{ display: "block", transform: "scaleY(-1)" }}>
          <MiniWindow image={image} sizes={sizes} />
        </Box>
      </Box>
      <Box
        as="span"
        data-dock-tile=""
        css={{
          position: "absolute",
          bottom: "0.4375rem",
          left: "50%",
          w: "1.875rem",
          transform: "translateX(-50%)",
          transformOrigin: "50% 100%",
          transition: "transform 0.15s ease-out, opacity 0.12s",
        }}
      >
        <MiniWindow image={image} sizes={sizes} slot />
        <svg
          aria-hidden="true"
          viewBox="0 0 16 13"
          style={{
            position: "absolute",
            right: "-0.4375rem",
            bottom: "-0.125rem",
            width: "0.875rem",
            height: "0.75rem",
            filter: "drop-shadow(0 1px 1px rgba(0, 0, 0, 0.45))",
          }}
        >
          <path
            d="M1 2.5A1.5 1.5 0 0 1 2.5 1h3.6l1.5 1.6h5.9A1.5 1.5 0 0 1 15 4.1v6.9a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 1 11z"
            fill="#8fb6e3"
            stroke="#4f78ad"
            strokeWidth="0.8"
          />
          <path d="M1.6 5.2h12.8" stroke="#b9d3f0" strokeWidth="0.8" />
        </svg>
      </Box>
      <Box
        as="span"
        aria-hidden="true"
        data-dock-light=""
        css={{
          position: "absolute",
          bottom: "0.125rem",
          left: "50%",
          w: "0.5rem",
          h: "0.25rem",
          bg: "radial-gradient(ellipse at center, #ffffff 0%, #dff4ff 30%, rgba(110, 190, 255, 0.8) 60%, transparent 76%)",
          borderRadius: "full",
          boxShadow: "0 0 0.375rem 0.0625rem rgba(130, 200, 255, 0.9)",
          transform: "translateX(-50%)",
        }}
      />
      <Box
        as="span"
        aria-hidden="true"
        data-dock-label=""
        css={{
          position: "absolute",
          bottom: "4rem",
          left: "50%",
          px: "2",
          py: "1",
          color: "white",
          opacity: 0,
          fontSize: "0.6875rem",
          whiteSpace: "nowrap",
          bg: "rgba(0, 0, 0, 0.72)",
          borderRadius: "full",
          transform: "translateX(-50%)",
          transition: "opacity 0.15s",
          pointerEvents: "none",
          textShadow: "0 1px 1px rgba(0, 0, 0, 0.6)",
        }}
      >
        {label}
      </Box>
    </Box>
  );
}

interface MiniWindowProps {
  image?: FeedPanelImage;
  sizes: string;
  /** The miniature the genie lands on; the reflection's copy is not. */
  slot?: boolean;
}

function MiniWindow({ image, sizes, slot = false }: MiniWindowProps) {
  return (
    <Box
      as="span"
      data-feed-panel-dock-window={slot ? "" : undefined}
      css={{
        display: "flex",
        flexDirection: "column",
        w: "full",
        bg: "#ffffff",
        border: "1px solid rgba(0, 0, 0, 0.5)",
        borderRadius: "0.125rem 0.125rem 0.0625rem 0.0625rem",
        boxShadow: "0 0.125rem 0.3125rem rgba(0, 0, 0, 0.45)",
        overflow: "hidden",
      }}
    >
      <Box
        as="span"
        css={{
          display: "flex",
          alignItems: "center",
          gap: "0.0625rem",
          h: "0.375rem",
          px: "0.125rem",
          bg: "linear-gradient(to bottom, #ececec 0%, #dcdcdc 40%, #c8c8c8 75%, #bababa 100%)",
          borderBottom: "1px solid #5f5f5f",
        }}
      >
        {MINI_LIGHTS.map((color) => (
          <Box
            as="span"
            key={color}
            css={{ w: "0.15625rem", h: "0.15625rem", borderRadius: "full" }}
            style={{ background: color }}
          />
        ))}
      </Box>
      <Box
        as="span"
        css={{ display: "block", aspectRatio: "1", w: "full", bg: "#e6e6e6", overflow: "hidden" }}
      >
        {image && (
          <img
            key={image.id}
            src={image.src}
            srcSet={image.srcSet || undefined}
            sizes={image.srcSet ? sizes : undefined}
            alt=""
            draggable={false}
            className={FIT_CLASS[image.fit === "contain" ? "contain" : "cover"]}
          />
        )}
      </Box>
      <Box
        as="span"
        css={{
          display: "block",
          h: "0.1875rem",
          bg: "linear-gradient(to bottom, #dcdcdc 0%, #c2c2c2 100%)",
          borderTop: "1px solid #8e8e8e",
        }}
      />
    </Box>
  );
}

const FIT_CLASS = {
  cover: css({
    display: "block",
    w: "full",
    h: "full",
    animation: "fadeInUp 0.4s ease-out",
    objectFit: "cover",
  }),
  contain: css({
    display: "block",
    w: "full",
    h: "full",
    bg: "#ffffff",
    animation: "fadeInUp 0.4s ease-out",
    objectFit: "contain",
  }),
} as const;

const MINI_LIGHTS = ["#e8483c", "#f4b324", "#45c238"] as const;
