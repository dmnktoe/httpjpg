import { FeedProfile } from "@httpjpg/ui";

import preview from "#.storybook/preview";

import { MOCK_FEED_AUTHOR } from "../shared/storybook-fixtures";

/**
 * The head of `/feed`: a ringed avatar, the name, a row of counters and a line
 * of bio as children.
 */
const meta = preview.meta({
  title: "Display/FeedProfile",
  component: FeedProfile,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  argTypes: {
    name: { control: "text", description: "Author name from the config story" },
    avatarSrc: { control: "text", description: "Avatar image URL" },
    stats: { control: "object", description: "Counters beside the name" },
    children: { control: "text", description: "The line under the name" },
  },
  args: {
    name: MOCK_FEED_AUTHOR.name,
    avatarSrc: MOCK_FEED_AUTHOR.avatarSrc,
    stats: [
      { value: "12", label: "posts" },
      { value: "∞", label: "followers" },
      { value: "0", label: "following" },
    ],
    children: "photo dumps, music ⋆ berlin",
  },
});

export const Default = meta.story();

export const WithoutAvatar = meta.story({
  args: { avatarSrc: undefined },
});

export const WithoutStats = meta.story({
  args: { stats: [] },
});
