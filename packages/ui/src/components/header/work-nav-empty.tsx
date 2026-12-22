import { Box } from "../box/box";
import type { WorkNavVariant } from "./work-nav";

interface WorkNavEmptyProps {
  variant: WorkNavVariant;
}

export function WorkNavEmpty({ variant }: WorkNavEmptyProps) {
  if (variant === "projects") {
    return (
      <Box as="span" css={{ opacity: 0.5, fontSize: "xs" }}>
        ╭─────────────────╮
        <br />│ ∅ coming soon ∅ │
        <br />
        ╰─────────────────╯
      </Box>
    );
  }
  return (
    <Box as="span" css={{ opacity: 0.5, fontSize: "xs" }}>
      ╭───────────────────╮
      <br />│ ⊹ taking clients ⊹ │
      <br />
      ╰───────────────────╯
    </Box>
  );
}
