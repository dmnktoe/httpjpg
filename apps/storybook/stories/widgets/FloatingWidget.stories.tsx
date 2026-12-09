import { Box, FloatingWidget } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";

/**
 * The one drag wrapper for the feed panel, the PSN card and the nostalgia
 * slideshow. From `floatingQuery` up it is fixed where `css` puts it and can be
 * dragged; below that it stays in the flow. A press only becomes a drag after a
 * few pixels, and the click that ends a drag is swallowed, so links inside
 * still open on a plain click.
 */
const meta = {
  title: "Widgets/FloatingWidget",
  component: FloatingWidget,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
  argTypes: {
    floatingQuery: {
      control: "text",
      description: "Media query from which the widget floats and drags",
      table: { defaultValue: { summary: "(min-width: 48rem)" } },
    },
  },
  args: { children: null },
} satisfies Meta<typeof FloatingWidget>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TopRight: Story = {
  render: (args) => (
    <FloatingWidget {...args} css={{ md: { position: "fixed", top: "6", right: "6" } }}>
      <Card />
    </FloatingWidget>
  ),
};

export const BottomLeft: Story = {
  render: (args) => (
    <FloatingWidget {...args} css={{ md: { position: "fixed", bottom: "6", left: "6" } }}>
      <Card />
    </FloatingWidget>
  ),
};

function Card() {
  return (
    <Box
      css={{
        w: "14rem",
        p: "4",
        fontFamily: "mono",
        fontSize: "sm",
        bg: "pageBg",
        border: "2px solid",
        borderColor: "pageFg",
      }}
    >
      ┌ drag me ┐
      <Box as="a" href="#clicked" css={{ display: "block", mt: "2", textDecoration: "underline" }}>
        a link still opens
      </Box>
    </Box>
  );
}
