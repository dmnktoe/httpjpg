import { Box, Lightbox, type LightboxItem, LightboxTrigger, useLightbox } from "@httpjpg/ui";

import preview from "#.storybook/preview";

import { OPTIMIZED_IMAGES } from "../shared/storybook-fixtures";

const ITEMS: LightboxItem[] = [
  {
    src: OPTIMIZED_IMAGES.landscape,
    alt: "Klosterkirche Nordshausen, wide",
    caption: "Time this wild beast in the jungle",
    copyright: "2025 httpjpg",
    copyrightSource: "id-100.online",
  },
  {
    src: OPTIMIZED_IMAGES.portrait,
    alt: "Klosterkirche Nordshausen, tall",
    caption: "The same nave, turned upright",
    copyright: "2025 httpjpg",
  },
  { src: OPTIMIZED_IMAGES.videoStill1, alt: "Video still 1" },
  {
    src: OPTIMIZED_IMAGES.videoStill2,
    alt: "Video still 2",
    copyright: "2025 Studio Name",
  },
];

const meta = preview.meta({
  title: "Media/Lightbox",
  component: Lightbox,
  parameters: {
    layout: "fullscreen",
    docs: { story: { inline: false, iframeHeight: "640px" } },
  },
  tags: ["autodocs"],
  // Controlled: no-ops suffice for the static stories; FromAThumbnail wires real state.
  args: {
    open: true,
    items: ITEMS,
    index: 0,
    onClose: () => {},
    onIndexChange: () => {},
  },
  argTypes: {
    open: { control: "boolean" },
    index: {
      control: { type: "number" as const, min: 0, max: ITEMS.length - 1 },
    },
    theme: {
      control: { type: "inline-radio" as const },
      options: [undefined, "light", "dark"],
      description: "Pins the theme instead of mirroring the page's `data-theme`.",
    },
  },
});

/** Caption on the left, credit on the right, counter and controls up top. */
export const Default = meta.story();

/** A tall image is bounded by height rather than width and stays uncropped. */
export const Portrait = meta.story({
  args: { index: 1 },
});

/** No caption and no credit collapses the bottom bar rather than leaving a gap. */
export const WithoutCaption = meta.story({
  args: { index: 2 },
});

/** A single item drops prev/next and the counter reads `[ 01 ]`. */
export const SingleImage = meta.story({
  args: { items: [ITEMS[0]!] },
});

/** Pins `data-theme` to dark: the portal restates the page theme, since it lands outside it. */
export const Dark = meta.story({
  args: { theme: "dark" },
});

/** A `video` item is bounded by width, since an embed cannot be measured from outside. */
export const WithVideo = meta.story({
  args: {
    items: [
      {
        src: "https://www.w3schools.com/html/mov_bbb.mp4",
        alt: "Big Buck Bunny",
        caption: "A native file, played in place",
        copyright: "2025 Blender Foundation",
        video: { source: "native" },
      },
    ],
  },
});

/** Real use: `LightboxTrigger` over a thumbnail (`corner` for video), `useLightbox` holds state. */
export const FromAThumbnail = meta.story({
  args: { open: false },
  render: () => {
    const Gallery = () => {
      const viewer = useLightbox();

      return (
        <Box
          css={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: "2",
            p: "4",
          }}
        >
          {ITEMS.map((item, index) => (
            <Box key={item.src} css={{ position: "relative", aspectRatio: "4/3" }}>
              <img
                src={item.src}
                alt={item.alt}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <LightboxTrigger
                label={`Open ${item.alt} at full size`}
                onClick={() => viewer.openAt(index)}
              />
            </Box>
          ))}
          <Lightbox
            open={viewer.open}
            items={ITEMS}
            index={viewer.index}
            onClose={viewer.close}
            onIndexChange={viewer.setIndex}
          />
        </Box>
      );
    };

    return <Gallery />;
  },
});
