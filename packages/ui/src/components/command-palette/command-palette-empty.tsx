"use client";

import type { MouseEvent } from "react";

import { Box } from "../box/box";
import { Button } from "../button/button";

interface CommandPaletteEmptyProps {
  query: string;
  /** Said in place of “no matches” when the search could not answer at all. */
  message?: string;
  canAsk: boolean;
  onAsk: () => void;
}

export function CommandPaletteEmpty({ query, message, canAsk, onAsk }: CommandPaletteEmptyProps) {
  return (
    <Box
      css={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "3",
        px: "4",
        py: "6",
        color: "pageMuted",
        fontFamily: "mono",
        fontSize: "sm",
        textAlign: "center",
      }}
    >
      <Box as="span" aria-hidden="true">
        (·_·)
      </Box>
      {message ? (
        <Box as="span" role="alert">
          {message}
        </Box>
      ) : (
        <Box as="span">no matches for “{query}”</Box>
      )}
      {canAsk && (
        <Button
          size="sm"
          variant="secondary"
          onMouseDown={(event: MouseEvent) => event.preventDefault()}
          onClick={onAsk}
          css={{ fontFamily: "mono" }}
        >
          ask instead ⌘↵
        </Button>
      )}
    </Box>
  );
}
