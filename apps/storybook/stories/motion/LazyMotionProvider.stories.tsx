import { Box, LazyMotionProvider } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";
import { m } from "motion/react";

const meta = {
  title: "Motion/LazyMotionProvider",
  component: LazyMotionProvider,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    children: { control: false, description: "Tree that may use `m.*` components" },
  },
  args: { children: null },
} satisfies Meta<typeof LazyMotionProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithMotionChild: Story = {
  render: () => (
    <LazyMotionProvider>
      <m.div animate={{ x: [0, 24, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>
        <Box css={{ p: "4", fontFamily: "mono", border: "2px solid", borderColor: "pageFg" }}>
          [ m.div ]
        </Box>
      </m.div>
    </LazyMotionProvider>
  ),
};
