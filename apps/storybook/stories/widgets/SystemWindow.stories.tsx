import { SystemWindow } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";

/**
 * The Snow Leopard window the dock apps share: glossy traffic lights (glyphs
 * on hover), a centred title, the body below. A light without its handler is
 * decoration.
 */
const meta = {
  title: "Widgets/SystemWindow",
  component: SystemWindow,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    label: { control: "text", description: "Names the window in the lights' labels" },
    title: { control: "text", description: "Title bar text; the label when left out" },
    zoomed: { control: "boolean" },
    onClose: { action: "close" },
    onMinimize: { action: "minimize" },
    onZoom: { action: "zoom" },
  },
  args: {
    label: "buddy",
    title: "Buddy List",
    onClose: () => {},
    onMinimize: () => {},
    onZoom: () => {},
    children: (
      <div style={{ width: 240, height: 140, padding: 12, fontSize: 12 }}>Window content</div>
    ),
  },
} satisfies Meta<typeof SystemWindow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Decoration: Story = {
  args: { onClose: undefined, onMinimize: undefined, onZoom: undefined },
};
