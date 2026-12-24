import { Box } from "../box/box";

interface TrackInfoProps {
  title?: string;
  artist?: string;
}

export function TrackInfo({ title, artist }: TrackInfoProps) {
  return (
    <>
      {title && (
        <Box
          css={{
            fontFamily: "mono",
            fontSize: "sm",
            fontWeight: "semibold",
            letterSpacing: "wide",
            truncate: true,
          }}
        >
          {title}
        </Box>
      )}
      {artist && (
        <Box css={{ mt: 0.5, opacity: 60, fontFamily: "mono", fontSize: "xs", truncate: true }}>
          {artist}
        </Box>
      )}
    </>
  );
}
