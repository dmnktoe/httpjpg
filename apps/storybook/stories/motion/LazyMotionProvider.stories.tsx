import { Box, LazyMotionProvider } from "@httpjpg/ui";
import { m } from "motion/react";

import preview from "#.storybook/preview";

/** Loads the `domMax` bundle once for `m.*` below it. Mount once at the app root. */
const meta = preview.meta({
  title: "Motion/LazyMotionProvider",
  component: LazyMotionProvider,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    children: {
      control: false,
      description: "Tree that may use `m.*` components",
    },
  },
  args: { children: null },
});

/** `strict` makes a full `motion.*` component throw inside the provider, so only `m.*` ships. */
export const WithMotionChild = meta.story({
  render: () => (
    <LazyMotionProvider>
      <m.div animate={{ x: [0, 24, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>
        <Box
          css={{
            p: "4",
            fontFamily: "mono",
            border: "2px solid",
            borderColor: "pageFg",
          }}
        >
          [ m.div ]
        </Box>
      </m.div>
    </LazyMotionProvider>
  ),
});
