import { css } from "styled-system/css";

import { Box } from "../box/box";
import type { FeedPanelImage } from "./feed-panel";

export interface FeedPanelMiniatureProps {
  image?: FeedPanelImage;
  sizes?: string;
}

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
          viewBox="0 0 18 16"
          style={{
            position: "absolute",
            right: "-0.5rem",
            bottom: "-0.1875rem",
            width: "1rem",
            height: "0.875rem",
            overflow: "visible",
            filter: "drop-shadow(0 1px 1px rgba(0, 0, 0, 0.5))",
          }}
        >
          {STACK.map((angle) => (
            <rect
              key={angle}
              x="3.5"
              y="2.5"
              width="11"
              height="11.5"
              rx="0.6"
              fill="#f4f2ec"
              stroke="#000000"
              strokeOpacity="0.35"
              strokeWidth="0.4"
              transform={`rotate(${angle} 9 8.25)`}
            />
          ))}
          <g transform="rotate(-4 9 8.75)">
            <rect
              x="3.5"
              y="3"
              width="11"
              height="12"
              rx="0.6"
              fill="#ffffff"
              stroke="#000000"
              strokeOpacity="0.4"
              strokeWidth="0.4"
            />
            <rect x="4.6" y="4.1" width="8.8" height="7.6" fill="#3f8ee0" />
            <rect x="4.6" y="4.1" width="8.8" height="3.4" fill="#79b8f2" />
            <circle cx="11.4" cy="6" r="1.1" fill="#ffe46b" />
            <path d="M4.6 11.7V9.4Q7 7.6 9.4 9.2T13.4 8.6V11.7Z" fill="#3fa34d" />
            <path d="M4.6 11.7V10.4Q8 9.2 13.4 10.6V11.7Z" fill="#2c7f3a" />
            <path d="M4.6 4.1H13.4L4.6 9Z" fill="#ffffff" opacity="0.35" />
            <path d="M4 3.5H14" stroke="#ffffff" strokeWidth="0.5" strokeLinecap="round" />
          </g>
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

const STACK = [-16, 10] as const;
