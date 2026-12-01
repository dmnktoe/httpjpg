"use client";

import type { MouseEvent } from "react";

import { Box } from "../box/box";
import { Button } from "../button/button";
import { Throbber } from "../throbber/throbber";

interface CommandPaletteFooterProps {
  statusLabel: string;
  busy?: boolean;
  canAsk: boolean;
  onAsk: () => void;
}

export function CommandPaletteFooter({
  statusLabel,
  busy = false,
  canAsk,
  onAsk,
}: CommandPaletteFooterProps) {
  return (
    <Box
      css={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "3",
        px: "4",
        py: "2",
        fontFamily: "mono",
        fontSize: "sm",
        borderColor: "pageBorder",
        borderTop: "1px solid",
      }}
    >
      <Box
        as="span"
        css={{ display: "inline-flex", alignItems: "center", gap: "2", color: "pageMuted" }}
      >
        {busy && <Throbber size="sm" css={{ color: "pageFg" }} />}
        {statusLabel}
      </Box>
      {/* Touch screens have no arrow keys; the hints would only be noise there. */}
      <Box
        as="span"
        aria-hidden="true"
        css={{
          display: { base: "none", md: "inline" },
          ml: "auto",
          color: "pageMuted",
          opacity: 0.7,
          whiteSpace: "nowrap",
        }}
      >
        ↑↓ move · ↵ open · esc close
      </Box>
      {canAsk && (
        <Button
          size="sm"
          // mousedown only keeps the input's focus; Enter and Space fire click, so act in onClick.
          onMouseDown={(event: MouseEvent) => event.preventDefault()}
          onClick={onAsk}
          css={{ flexShrink: 0, fontFamily: "mono" }}
        >
          ask ⌘↵
        </Button>
      )}
    </Box>
  );
}
