import { Box, FeedPost } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";

import { MOCK_FEED_AUTHOR, MOCK_FEED_POSTS, OPTIMIZED_IMAGES } from "../shared/storybook-fixtures";

const [CAROUSEL, SINGLE] = MOCK_FEED_POSTS;

const meta = {
  title: "Display/FeedPost",
  component: FeedPost,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <Box css={{ maxW: "30rem", mx: "auto" }}>
        <Story />
      </Box>
    ),
  ],
  argTypes: {
    ratio: {
      control: "inline-radio",
      options: ["1/1", "4/5"],
      description: "Aspect ratio shared by every image",
      table: { defaultValue: { summary: "1/1" } },
    },
    caption: { control: "text" },
    date: { control: "text", description: "Preformatted date label" },
    href: { control: "text", description: "Permalink; images and date link to it" },
    onImageClick: { action: "imageClick", description: "Only without `href`, e.g. a lightbox" },
  },
  args: {
    images: CAROUSEL.images,
    ratio: "4/5",
    caption: CAROUSEL.caption,
    date: CAROUSEL.date,
    dateTime: CAROUSEL.dateTime,
    author: MOCK_FEED_AUTHOR,
  },
} satisfies Meta<typeof FeedPost>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Carousel: Story = {};

export const SingleContained: Story = {
  args: {
    images: SINGLE.images,
    ratio: "1/1",
    caption: SINGLE.caption,
    date: SINGLE.date,
    dateTime: SINGLE.dateTime,
  },
};

export const Linked: Story = {
  args: { href: "/feed/outlet-store" },
};

export const WithoutAuthor: Story = {
  args: { author: undefined },
};

export const MusicOnly: Story = {
  args: {
    images: [],
    cover: OPTIMIZED_IMAGES.videoStill3Preview,
    caption: "on repeat",
    children: (
      <Box
        css={{
          p: "3",
          fontFamily: "mono",
          fontSize: "sm",
          border: "1px solid",
          borderColor: "pageBorder",
        }}
      >
        ▶ music player
      </Box>
    ),
  },
};
