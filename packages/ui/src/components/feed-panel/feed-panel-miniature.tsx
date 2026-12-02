import { css } from "styled-system/css";

import { Box } from "../box/box";
import type { FeedPanelImage } from "./feed-panel";

export interface FeedPanelMiniatureProps {
  /** The picture the window shows. */
  image?: FeedPanelImage;
  /** The window's own `sizes`, so the miniature reuses the rendition it already loaded. */
  sizes?: string;
}

/** The feed window shrunk to a dock slot: bars, the picture in view and the folder badge. */
export function FeedPanelMiniature({
  image,
  sizes = "(min-width: 768px) 224px, 100vw",
}: FeedPanelMiniatureProps) {
  return (
    <Box
      as="span"
      data-feed-panel-miniature=""
      css={{
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-end",
        w: "full",
        h: "full",
      }}
    >
      <Box as="span" css={{ position: "relative", display: "block", w: "1.8125rem" }}>
        <Box
          as="span"
          data-dock-target=""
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
            css={{
              display: "block",
              aspectRatio: "1",
              w: "full",
              bg: "#e6e6e6",
              overflow: "hidden",
            }}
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
