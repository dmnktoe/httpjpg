import { MusicPlayer } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";

import { OPTIMIZED_IMAGES } from "../shared/storybook-fixtures";

/** Embed (Spotify / SoundCloud) or local MP3. Embeds stay out of the page-wide audio queue. */
const meta = {
  title: "Widgets/MusicPlayer",
  component: MusicPlayer,
  parameters: {
    layout: "padded",
  },
  tags: ["autodocs"],
  argTypes: {
    source: {
      control: "select",
      options: ["mp3", "spotify", "soundcloud"] as const,
      description: "Music source type",
      table: { defaultValue: { summary: "mp3" } },
    },
    src: { control: "text", description: "Source URL or Spotify URI" },
    title: { control: "text", description: "Track title (MP3 display)" },
    artist: { control: "text", description: "Artist name (MP3 display)" },
    artwork: { control: "text", description: "Artwork URL (MP3 display)" },
    spotifySize: {
      control: "select",
      options: ["compact", "normal"] as const,
      description: "Spotify embed size",
      table: { defaultValue: { summary: "normal" } },
    },
    showArtwork: {
      control: "boolean",
      description: "Show album artwork",
      table: { defaultValue: { summary: "true" } },
    },
    showInfo: {
      control: "boolean",
      description: "Show track info",
      table: { defaultValue: { summary: "true" } },
    },
    autoPlay: {
      control: "boolean",
      description: "Auto play audio",
      table: { defaultValue: { summary: "false" } },
    },
    decoration: {
      control: "text",
      description: "ASCII decoration pattern shown around the player",
      table: { defaultValue: { summary: "ASCII_DIVIDER_MUSIC" } },
    },
  },
} satisfies Meta<typeof MusicPlayer>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Compact Spotify track embed with ASCII decorations. */
export const SpotifyTrack: Story = {
  args: {
    source: "spotify",
    src: "spotify:track:4VAwmUsWjEgK6yAkv2epvG",
    spotifySize: "compact",
    decoration: "･ﾟ⋆ ♪ ♫ ･ﾟ⋆",
  },
};

/** Full-size Spotify track embed. */
export const SpotifyTrackFull: Story = {
  args: {
    source: "spotify",
    src: "spotify:track:4VAwmUsWjEgK6yAkv2epvG",
    spotifySize: "normal",
    decoration: "⋆.˚ ᡣ𐭩 .𖥔˚ MUSIC ⋆.˚✮",
  },
};

/** Spotify album embed with track list. */
export const SpotifyAlbum: Story = {
  args: {
    source: "spotify",
    src: "spotify:album:1DFixLWuPkv3KT3TnV35m3",
    spotifySize: "normal",
    decoration: "✧･ﾟ: *✧･ﾟ:* ALBUM *:･ﾟ✧*:･ﾟ✧",
  },
};

/** SoundCloud track embed with ASCII decorations. */
export const SoundCloudTrack: Story = {
  args: {
    source: "soundcloud",
    src: "https://soundcloud.com/te3shay/u-got-swag-forget-the-rest",
    decoration: "･ﾟ⋆ ♪ ♫ ･ﾟ⋆",
  },
};

/** HTML5 MP3 player: play/pause, seek, volume, time, artwork and track info. */
export const MP3Player: Story = {
  args: {
    source: "mp3",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    title: "Example Track",
    artist: "Example Artist",
    artwork: OPTIMIZED_IMAGES.videoStill1Preview,
    showArtwork: true,
    showInfo: true,
    autoPlay: false,
    decoration: "･ﾟ⋆ ♪ ♫ ･ﾟ⋆",
  },
};

/** MP3 player without artwork — controls and track info only. */
export const MinimalMP3: Story = {
  args: {
    source: "mp3",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    title: "Example Track",
    artist: "Example Artist",
    showArtwork: false,
    showInfo: true,
    autoPlay: false,
    decoration: "・゜゜・。。・゜゜・。",
  },
};

/** MP3 player with controls only, no track info. */
export const ControlsOnly: Story = {
  args: {
    source: "mp3",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    showArtwork: false,
    showInfo: false,
    autoPlay: false,
    decoration: "⋄ ⋄ ⋄",
  },
};

/** MP3 player with custom ASCII/kawaii decoration. */
export const CustomDecoration: Story = {
  args: {
    source: "mp3",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    title: "Example Track",
    artist: "Example Artist",
    artwork: OPTIMIZED_IMAGES.videoStill1Preview,
    showArtwork: true,
    showInfo: true,
    autoPlay: false,
    decoration: "⋆.˚ ✮ ᡣ𐭩 .𖥔˚ VIBES ⋆.˚✮✮˚.⋆",
  },
};

/** MP3 player with custom header and footer content. */
export const WithHeaderFooter: Story = {
  args: {
    source: "mp3",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    title: "Example Track",
    artist: "Example Artist",
    artwork: OPTIMIZED_IMAGES.videoStill1Preview,
    showArtwork: true,
    showInfo: true,
    autoPlay: false,
    decoration: "･ﾟ⋆ ♪ ♫ ･ﾟ⋆",
  },
  render: (args) => (
    <MusicPlayer
      {...args}
      headerContent={<div>🎵 NOW PLAYING ･ﾟ⋆</div>}
      footerContent={<div>Released 2025</div>}
    />
  ),
};
