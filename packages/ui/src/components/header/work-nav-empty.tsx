import { Box } from "../box/box";

export function WorkNavEmpty() {
  return (
    <Box as="span" css={{ opacity: 0.5, fontSize: "xs" }}>
      ╭─────────────────╮
      <br />│ ∅ coming soon ∅ │
      <br />
      ╰─────────────────╯
    </Box>
  );
}
