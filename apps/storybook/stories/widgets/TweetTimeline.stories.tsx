import { TweetTimeline } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";

/**
 * A client for the X timeline that is its own window: an Aqua glass speech
 * bubble with the bluebird perched on its rim (chirping while a post is
 * unread), gel buttons to close and minimize, the profile with a white Follow
 * capsule, the latest posts on white paper in alternating rows with a blue
 * selection on hover, Mail's blue dot on unread posts and a status line below.
 */
const meta = {
  title: "Widgets/TweetTimeline",
  component: TweetTimeline,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  args: {
    name: "icon",
    handle: "ganzaltersnack",
    profileHref: "https://x.com/ganzaltersnack",
    avatarSrc: "/images/nostalgia/m2.jpg",
    followers: 1284,
    onClose: fn(),
    onMinimize: fn(),
    posts: [
      {
        id: "4",
        text: "new grid editor is live, @storyblok bridge and all #buildinpublic",
        href: "https://x.com/ganzaltersnack/status/4",
        createdAt: hoursAgo(2),
        unread: true,
        media: true,
      },
      {
        id: "3",
        text: "cyberattacke auf transfermarkt de??",
        href: "https://x.com/ganzaltersnack/status/3",
        createdAt: hoursAgo(30),
        unread: true,
      },
      {
        id: "2",
        text: "kay one in der halbzeitpause #WM2026",
        href: "https://x.com/ganzaltersnack/status/2",
        createdAt: hoursAgo(24 * 40),
        quote: true,
      },
      {
        id: "1",
        text: "schwarz rot goldene marinade https://httpjpg.com/feed/marinade",
        href: "https://x.com/ganzaltersnack/status/1",
        createdAt: hoursAgo(24 * 220),
      },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ padding: 32, background: "linear-gradient(#5b7fa8, #2c4a6e)" }}>
        <div style={{ width: "20rem" }}>
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof TweetTimeline>;

export default meta;

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}
type Story = StoryObj<typeof meta>;

export const Timeline: Story = {};

export const AllRead: Story = {
  args: {
    posts: meta.args.posts.map((post) => ({ ...post, unread: false })),
  },
};

export const Loading: Story = {
  args: { posts: [], loading: true, followers: null, avatarSrc: null },
};
