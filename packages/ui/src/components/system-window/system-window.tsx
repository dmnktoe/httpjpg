import type { ReactNode } from "react";
import type { SystemStyleObject } from "styled-system/types";

import { Box } from "../box/box";
import { SystemWindowLights } from "./system-window-lights";

export interface SystemWindowProps {
  label: string;
  title?: string;
  icon?: ReactNode;
  onClose?: () => void;
  onMinimize?: () => void;
  onZoom?: () => void;
  zoomed?: boolean;
  children: ReactNode;
  css?: SystemStyleObject;
}

export function SystemWindow({
  label,
  title = label,
  icon,
  onClose,
  onMinimize,
  onZoom,
  zoomed = false,
  children,
  css: cssProp,
}: SystemWindowProps) {
  return (
    <Box
      data-system-window=""
      css={{
        display: "flex",
        flexDirection: "column",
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
        ...cssProp,
      }}
    >
      <Box
        as="span"
        data-system-window-titlebar=""
        css={{
          display: "grid",
          flexShrink: 0,
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "center",
          h: "1.375rem",
          px: "0.4375rem",
          color: "#4a4a4a",
          fontSize: "0.75rem",
          bg: "linear-gradient(to bottom, #ececec 0%, #dcdcdc 40%, #c8c8c8 75%, #bababa 100%)",
          borderBottom: "1px solid #5f5f5f",
          boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.95)",
          cursor: "grab",
          userSelect: "none",
          textShadow: "0 1px 0 rgba(255, 255, 255, 0.75)",
        }}
      >
        <SystemWindowLights
          close={onClose && { label: `Close the ${label} window`, onClick: onClose }}
          minimize={onMinimize && { label: `Minimize the ${label} window`, onClick: onMinimize }}
          zoom={
            onZoom && {
              label: zoomed ? `Shrink the ${label} window` : `Enlarge the ${label} window`,
              onClick: onZoom,
              pressed: zoomed,
            }
          }
        />
        <Box
          as="span"
          css={{
            display: "flex",
            alignItems: "center",
            gap: "1",
            minW: "0",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            overflow: "hidden",
          }}
        >
          {icon}
          {title}
        </Box>
        <span />
      </Box>
      {children}
    </Box>
  );
}

const WINDOW_FONT =
  '"Lucida Grande", "Lucida Sans Unicode", "Helvetica Neue", Helvetica, Arial, sans-serif';
