import { css } from "styled-system/css";

import { Box } from "../box/box";

interface TrackArtworkProps {
  src: string;
  title?: string;
}

export function TrackArtwork({ src, title }: TrackArtworkProps) {
  return (
    <Box
      css={{
        display: "flex",
        flexShrink: 0,
        justifyContent: "center",
        alignItems: "center",
        w: 16,
        h: 16,
        background: "neutral.100",
        borderRadius: "sm",
        overflow: "hidden",
      }}
    >
      <img
        src={src}
        alt={title || "Album artwork"}
        className={css({ w: "full", h: "full", objectFit: "cover" })}
      />
    </Box>
  );
}
