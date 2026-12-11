import { Box, SearchTrigger } from "@httpjpg/ui";

import preview from "#.storybook/preview";

const meta = preview.meta({
  title: "Navigation/SearchTrigger",
  component: SearchTrigger,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  args: {
    label: "search",
  },
  argTypes: {
    label: { control: "text" },
    onTrigger: {
      description:
        "Overrides the default `openSearch` window event. Left unset, the palette listens for it.",
    },
  },
});

/** Inline link. After mount the shortcut reads `⌘+𝙆` (Apple), `^+𝙆`, or a word on touch. */
export const Playground = meta.story();

export const CustomTouchLabel = meta.story({
  args: { label: "search or ask" },
});

/** In the nav's decorative line, which is where it actually lives. */
export const InNavLine = meta.story({
  render: (args) => (
    <Box
      css={{
        w: "24rem",
        p: "4",
        fontSize: "sm",
        lineHeight: "snug",
        border: "1px dashed",
        borderColor: "pageBorder",
      }}
    >
      <Box as="span">
        —————— ꀭꉣꁅ! :))))) ･ﾟ⋆ 🎀 𝒽𝓊𝒽𝓊𝓊𝓊 𝒽𝓉𝓉𝓅 &&& —————— 𝒿𝓅𝑔❣ 𝓈(^‿^)-𝒷))){" "}
        <SearchTrigger {...args} />
      </Box>
    </Box>
  ),
});
