import type { SystemStyleObject } from "styled-system/types";

import { Box } from "../box/box";

export interface FeedPanelTabProps {
  /** Brings the closed window back. */
  onOpen: () => void;
  /** @default "feed" */
  label?: string;
  css?: SystemStyleObject;
}

/** What is left of a closed `FeedPanel`: a small glossy tab that opens it again. */
export function FeedPanelTab({ onOpen, label = "feed", css: cssProp }: FeedPanelTabProps) {
  return (
    <Box
      as="button"
      type="button"
      onClick={onOpen}
      aria-label={`Open the ${label} window again`}
      data-feed-panel-tab=""
      css={{
        display: "inline-flex",
        alignItems: "center",
        gap: "1",
        h: "1.375rem",
        px: "2.5",
        color: "#4a4a4a",
        fontFamily:
          '"Lucida Grande", "Lucida Sans Unicode", "Helvetica Neue", Helvetica, sans-serif',
        fontSize: "0.6875rem",
        lineHeight: "none",
        textShadow: "0 1px 0 rgba(255, 255, 255, 0.75)",
        bg: "linear-gradient(to bottom, #ececec 0%, #dcdcdc 40%, #c8c8c8 75%, #bababa 100%)",
        border: "1px solid rgba(0, 0, 0, 0.45)",
        borderRadius: "full",
        boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 0.25rem 0.75rem rgba(0, 0, 0, 0.3)",
        cursor: "pointer",
        "&:active": { filter: "brightness(0.9)" },
        "&:focus-visible": { outline: "2px solid #5b9dd9", outlineOffset: "2px" },
        ...cssProp,
      }}
    >
      <svg aria-hidden="true" viewBox="0 0 8 8" style={{ width: "0.4375rem", height: "0.4375rem" }}>
        <path d="M0.8 6 4 1.2 7.2 6z" fill="#5a5a5a" />
      </svg>
      {label}
    </Box>
  );
}
