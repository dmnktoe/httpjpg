import { Box, Button, Headline, HStack, Paragraph, VStack } from "@httpjpg/ui";

import preview from "#.storybook/preview";

import { alignArgType, justifyArgType, spacingArgType } from "../shared/storybook-helpers";

/** Flex stack. `VStack` / `HStack` are direction presets of the same primitive. */
const meta = preview.meta({
  title: "Layout/Stack",
  component: VStack,
  parameters: {
    layout: "padded",
  },
  tags: ["autodocs"],
});

export const Basic = meta.story({
  globals: { theme: "light" },
  args: {
    gap: "4",
    align: "stretch",
    justify: "start",
    children: null,
  },
  argTypes: {
    gap: spacingArgType("Spacing between items", "4"),
    align: alignArgType("Alignment on cross axis", "stretch"),
    justify: justifyArgType("Justification on main axis", "start"),
  },
  render: (args) => (
    <VStack gap={args.gap} align={args.align} justify={args.justify}>
      <Box css={{ w: "full", p: "4", bg: "neutral.100" }}>Item 1</Box>
      <Box css={{ w: "full", p: "4", bg: "neutral.200" }}>Item 2</Box>
      <Box css={{ w: "full", p: "4", bg: "neutral.300" }}>Item 3</Box>
    </VStack>
  ),
});

/** Try different gap, align and justify values. */
export const Playground = meta.story({
  globals: { theme: "light" },
  args: {
    gap: "4",
    align: "stretch",
    justify: "start",
    children: (
      <>
        <Box css={{ w: "full", p: "4", bg: "neutral.100" }}>Item 1</Box>
        <Box css={{ w: "full", p: "4", bg: "neutral.200" }}>Item 2</Box>
        <Box css={{ w: "full", p: "4", bg: "neutral.300" }}>Item 3</Box>
      </>
    ),
  },
  argTypes: {
    gap: spacingArgType("Spacing between items", "4"),
    align: alignArgType("Alignment on cross axis", "stretch"),
    justify: justifyArgType("Justification on main axis", "start"),
  },
});

/** Vertical stack (`VStack`). */
export const Vertical = meta.story({
  globals: { theme: "light" },
  args: {
    children: null,
  },
  render: () => (
    <VStack gap="4">
      <Box css={{ w: "full", p: "4", bg: "neutral.100" }}>Item 1</Box>
      <Box css={{ w: "full", p: "4", bg: "neutral.200" }}>Item 2</Box>
      <Box css={{ w: "full", p: "4", bg: "neutral.300" }}>Item 3</Box>
    </VStack>
  ),
});

/** Horizontal stack (`HStack`). */
export const Horizontal = meta.story({
  globals: { theme: "light" },
  args: {
    children: null,
  },
  render: () => (
    <HStack gap="4">
      <Box css={{ p: "4", bg: "neutral.100" }}>Item 1</Box>
      <Box css={{ p: "4", bg: "neutral.200" }}>Item 2</Box>
      <Box css={{ p: "4", bg: "neutral.300" }}>Item 3</Box>
    </HStack>
  ),
});

/** Card layout with `VStack`. */
export const CardLayout = meta.story({
  globals: { theme: "light" },
  args: {
    children: null,
  },
  render: () => (
    <VStack gap="6" css={{ maxW: "400px" }}>
      <Box
        css={{
          p: "6",
          bg: "white",
          border: "1px solid",
          borderColor: "neutral.200",
        }}
      >
        <VStack gap="2">
          <Headline level={3}>Card Title</Headline>
          <Paragraph>Some descriptive text for this card component.</Paragraph>
        </VStack>
      </Box>
      <Box
        css={{
          p: "6",
          bg: "white",
          border: "1px solid",
          borderColor: "neutral.200",
        }}
      >
        <VStack gap="2">
          <Headline level={3}>Another Card</Headline>
          <Paragraph>More content in the second card.</Paragraph>
        </VStack>
      </Box>
    </VStack>
  ),
});

/** Button group with `HStack`. */
export const ButtonGroup = meta.story({
  args: {
    children: null,
  },
  render: () => (
    <HStack gap="4">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="accent">Accent</Button>
    </HStack>
  ),
});

export const Centered = meta.story({
  args: {
    children: null,
  },
  render: () => (
    <VStack gap="6" align="center" css={{ p: "12" }}>
      <Headline level={1}>Centered Title</Headline>
      <Box css={{ maxW: "600px", textAlign: "center" }}>
        <Paragraph>
          This content is centered horizontally within the stack. Perfect for hero sections and
          call-to-actions.
        </Paragraph>
      </Box>
      <Button variant="primary">Get Started</Button>
    </VStack>
  ),
});

export const SpaceBetween = meta.story({
  globals: { theme: "light" },
  args: {
    children: null,
  },
  render: () => (
    <HStack fullWidth css={{ justifyContent: "space-between", p: "4", bg: "neutral.100" }}>
      <Headline level={3}>Logo</Headline>
      <HStack gap="4">
        <Button variant="secondary" size="sm">
          Login
        </Button>
        <Button variant="primary" size="sm">
          Sign Up
        </Button>
      </HStack>
    </HStack>
  ),
});

export const GapSizes = meta.story({
  globals: { theme: "light" },
  args: {
    children: null,
  },
  render: () => (
    <VStack gap="8">
      <VStack gap="2">
        <Box css={{ fontWeight: "600" }}>
          <Paragraph>Gap 0:</Paragraph>
        </Box>
        <VStack gap="0">
          <Box css={{ p: "2", bg: "neutral.100" }}>Item 1</Box>
          <Box css={{ p: "2", bg: "neutral.200" }}>Item 2</Box>
        </VStack>
      </VStack>

      <VStack gap="2">
        <Box css={{ fontWeight: "600" }}>
          <Paragraph>Gap 2:</Paragraph>
        </Box>
        <VStack gap="2">
          <Box css={{ p: "2", bg: "neutral.100" }}>Item 1</Box>
          <Box css={{ p: "2", bg: "neutral.200" }}>Item 2</Box>
        </VStack>
      </VStack>

      <VStack gap="2">
        <Box css={{ fontWeight: "600" }}>
          <Paragraph>Gap 8:</Paragraph>
        </Box>
        <VStack gap="8">
          <Box css={{ p: "2", bg: "neutral.100" }}>Item 1</Box>
          <Box css={{ p: "2", bg: "neutral.200" }}>Item 2</Box>
        </VStack>
      </VStack>
    </VStack>
  ),
});
