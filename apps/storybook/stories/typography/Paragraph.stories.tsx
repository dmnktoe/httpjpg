import { Paragraph } from "@httpjpg/ui";

import preview from "#.storybook/preview";

const meta = preview.meta({
  title: "Typography/Paragraph",
  component: Paragraph,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Body copy. `size` follows the type scale; `maxWidth` defaults to a readable measure.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    as: {
      control: { type: "select" },
      options: ["p", "span", "div"],
      description: "Render as different HTML element",
      table: {
        defaultValue: { summary: "p" },
      },
    },
    size: {
      control: { type: "select" },
      options: ["sm", "md", "lg", "xl"],
      description: "Visual size variant",
      table: {
        type: { summary: "sm | md | lg | xl" },
        defaultValue: { summary: "sm" },
      },
    },
    align: {
      control: { type: "select" },
      options: ["left", "center", "right", "justify"],
      description: "Text alignment",
      table: {
        type: { summary: "left | center | right | justify" },
        defaultValue: { summary: "left" },
      },
    },
    color: {
      control: { type: "select" },
      options: ["default", "muted", "dimmed"],
      description: "Text color variant",
      table: {
        defaultValue: { summary: "default" },
      },
    },
    weight: {
      control: { type: "select" },
      options: ["normal", "medium", "semibold"],
      description: "Font weight",
      table: {
        defaultValue: { summary: "normal" },
      },
    },
    maxWidth: {
      control: "text",
      description:
        "Max width: `true` → 65ch, preset (`narrow|readable|wide|extra-wide`), or any CSS length",
      table: {
        type: {
          summary: "boolean | 'narrow' | 'readable' | 'wide' | 'extra-wide' | string",
        },
        defaultValue: { summary: "false" },
      },
    },
    spacing: {
      control: "boolean",
      description: "Add bottom spacing for multiple paragraphs",
      table: {
        defaultValue: { summary: "false" },
      },
    },
    children: {
      control: "text",
      description: "Paragraph content",
    },
  },
});

const longText =
  "Typography is the art and technique of arranging type to make written language legible, readable, and appealing when displayed. The arrangement of type involves selecting typefaces, point sizes, line lengths, line spacing, letter spacing, and spaces between pairs of letters.";

const mediumText =
  "Good typography enhances readability and creates visual hierarchy. It guides the reader's eye through the content naturally.";

const shortText = "A brief statement about design principles.";

export const Basic = meta.story({
  args: {
    size: "sm",
    align: "left",
    color: "default",
    weight: "normal",
    maxWidth: true,
    spacing: false,
    children: mediumText,
  },
});

/** Medium size for standard body text. */
export const Medium = meta.story({
  args: {
    size: "md",
    children: mediumText,
  },
});

/** Large paragraph for emphasis or introductory text. */
export const Large = meta.story({
  args: {
    size: "lg",
    children: longText,
  },
});

/** Extra large paragraph for hero or prominent text. */
export const ExtraLarge = meta.story({
  args: {
    size: "xl",
    children: longText,
  },
});

/** Centered paragraph, useful for quotes or callouts. */
export const Centered = meta.story({
  args: {
    align: "center",
    maxWidth: false,
    children: shortText,
  },
});

export const RightAligned = meta.story({
  args: {
    align: "right",
    maxWidth: false,
    children: shortText,
  },
});

/** Justified paragraph for formal layouts. */
export const Justified = meta.story({
  args: {
    align: "justify",
    children: longText,
  },
});

/** Muted color for secondary text. */
export const MutedColor = meta.story({
  args: {
    color: "muted",
    children: mediumText,
  },
});

/** Dimmed color for tertiary text. */
export const DimmedColor = meta.story({
  args: {
    color: "dimmed",
    children: mediumText,
  },
});

/** Medium weight for emphasis. */
export const MediumWeight = meta.story({
  args: {
    weight: "medium",
    children: mediumText,
  },
});

/** Semibold weight for strong emphasis. */
export const SemiboldWeight = meta.story({
  args: {
    weight: "semibold",
    children: mediumText,
  },
});

/** No max-width: spans the full container width. */
export const FullWidth = meta.story({
  args: {
    maxWidth: false,
    children: longText,
  },
});

export const CustomMaxWidth = meta.story({
  args: {
    maxWidth: "80ch",
    children: longText,
  },
});

export const AsSpan = meta.story({
  args: {
    as: "span",
    size: "sm",
    children: "This renders as a <span> element.",
  },
});

/** Multiple paragraphs demonstrating typical content flow. */
export const MultiParagraph = meta.story({
  args: {
    children: null,
  },
  render: () => (
    <>
      <Paragraph size="lg" spacing>
        Typography is fundamental to good design. It creates hierarchy, organizes information, and
        makes content accessible.
      </Paragraph>
      <Paragraph spacing>
        The choice of typeface, size, spacing, and alignment all contribute to the overall reading
        experience. Proper typography enhances comprehension and keeps readers engaged.
      </Paragraph>
      <Paragraph size="sm" color="muted">
        Small text suits captions, footnotes, or supplementary information that supports the main
        content without overwhelming it.
      </Paragraph>
    </>
  ),
});

export const CombinedFeatures = meta.story({
  args: {
    children: null,
  },
  render: () => (
    <>
      <Paragraph size="xl" weight="semibold" spacing>
        Large Bold Heading Paragraph
      </Paragraph>
      <Paragraph size="lg" color="muted" spacing>
        Medium muted introduction text with optimal reading width.
      </Paragraph>
      <Paragraph align="justify" spacing>
        {longText}
      </Paragraph>
      <Paragraph size="sm" color="dimmed" maxWidth="40ch">
        Small dimmed footnote with narrow max-width for captions.
      </Paragraph>
    </>
  ),
});

/** Custom styling with the `css` prop; use `{token}` references for design tokens. */
export const CustomStyled = meta.story({
  args: {
    children: "This paragraph uses the css prop for custom styling with token references.",
  },
  render: (args) => (
    <Paragraph
      {...args}
      css={{
        fontSize: "{fontSizes.base}", // Token reference syntax for Panda CSS
        color: "#DC2626",
        fontStyle: "italic",
        borderLeft: "4px solid #F87171",
        pl: "4",
      }}
    />
  ),
});
