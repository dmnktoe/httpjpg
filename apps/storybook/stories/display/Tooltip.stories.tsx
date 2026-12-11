import { Box, Button, Tooltip } from "@httpjpg/ui";
import type { ComponentPropsWithoutRef } from "react";

import preview from "#.storybook/preview";

const PLACEMENTS = ["top", "bottom"] as const;

const meta = preview.meta({
  title: "Display/Tooltip",
  component: Tooltip,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    placement: {
      control: { type: "select" as const },
      options: PLACEMENTS,
      table: { defaultValue: { summary: "top" } },
    },
    delay: {
      control: { type: "number" as const },
      table: { defaultValue: { summary: "0" } },
    },
    disabled: { control: "boolean" },
    label: { control: "text" },
  },
});

export const Playground = meta.story({
  args: {
    label: "@dmnktoe",
    placement: "top",
    children: <Button>hover me</Button>,
  },
});

export const Placements = meta.story({
  args: { label: "@dmnktoe", children: <span>trigger</span> },
  render: (args) => (
    <Box css={{ display: "flex", gap: "12", py: "12" }}>
      {PLACEMENTS.map((placement) => (
        <Tooltip key={placement} {...args} placement={placement}>
          <Box as="span" css={{ fontFamily: "mono", fontSize: "sm" }}>
            {placement}
          </Box>
        </Tooltip>
      ))}
    </Box>
  ),
});

export const OnAnAvatar = meta.story({
  args: { label: "@dmnktoe", children: <span>trigger</span> },
  render: (args) => (
    <Box css={{ py: "12" }}>
      <Tooltip {...args}>
        <Dot size="avatar" />
      </Tooltip>
    </Box>
  ),
});

export const LongLabel = meta.story({
  args: {
    label: "the frame grows with the label",
    children: <Button>hover me</Button>,
  },
});

export const AtTheViewportEdges = meta.story({
  args: {
    label: "a label far wider than the trigger it hangs off",
    children: <span>trigger</span>,
  },
  parameters: { layout: "fullscreen" as const },
  render: (args) => (
    <Box
      css={{
        display: "flex",
        justifyContent: "space-between",
        px: "1",
        py: "24",
      }}
    >
      {EDGES.map((edge) => (
        <Tooltip key={edge} {...args} placement="bottom">
          <Dot size="tiny" />
        </Tooltip>
      ))}
    </Box>
  ),
});

export const Delayed = meta.story({
  args: {
    label: "@dmnktoe",
    delay: 1000,
    children: <Button>rest here for a second</Button>,
  },
});

export const Disabled = meta.story({
  args: {
    label: "never shown",
    disabled: true,
    children: <Button>nothing happens</Button>,
  },
});

interface DotProps extends ComponentPropsWithoutRef<"span"> {
  size: "avatar" | "tiny";
}

// The tooltip clones its handlers onto the trigger, so they must reach a real element.
function Dot({ size, ...props }: DotProps) {
  return (
    <Box
      as="span"
      {...props}
      css={{
        display: "inline-block",
        w: size === "avatar" ? "8" : "4",
        h: size === "avatar" ? "8" : "4",
        bg: "primary.500",
        border: "1px solid",
        borderColor: "pageBorder",
        borderRadius: "full",
      }}
    />
  );
}

const EDGES = ["left", "right"] as const;
