import { WORK_TAG_DATASOURCE_SLUG } from "@httpjpg/storyblok-utils";

import type { StoryblokField } from "../../src/index";
import type { BlockDef } from "../lib/block";
import { field, tabbed } from "../lib/fields";
import { inlineOptions, SITE_LOCALE_OPTIONS } from "../lib/options";

function seoTab(fields: Record<string, StoryblokField> = {}): Record<string, StoryblokField> {
  return tabbed("SEO", "seo", {
    seo_title: field.text("SEO Title", {
      translatable: true,
      description: "Replaces the title in search results and link previews.",
      tooltip: true,
    }),
    seo_description: field.textarea("SEO Description", {
      translatable: true,
      description: "≤ 160 characters",
    }),
    og_image: field.asset("Share Image", ["images"], {
      description: "Replaces the generated card in link previews.",
      tooltip: true,
    }),
    noindex: field.boolean("Hide From Search Engines", "false", {
      description: "Adds noindex and leaves the page out of the sitemap.",
      tooltip: true,
    }),
    ...fields,
  });
}

export const pageBlocks: BlockDef[] = [
  {
    name: "page",
    display_name: "Page",
    group: "Pages",
    is_root: true,
    icon: "block-doc",
    color: "#3b82f6",
    preview_field: "title",
    schema: {
      body: field.bloks("Body"),
      title: field.text("Title", { translatable: true }),
      language: field.options("Language", SITE_LOCALE_OPTIONS, {
        description:
          "Drives <html lang>, the Open Graph locale and schema.org inLanguage of this page. Empty uses the site locale.",
        tooltip: true,
      }),
      isDark: field.boolean("Dark Mode"),
      ...seoTab(),
    },
  },
  {
    name: "download_item",
    display_name: "Download",
    group: "Pages",
    icon: "block-doc",
    color: "#316ac5",
    preview_field: "name",
    schema: {
      name: field.text("Name", {
        required: true,
        translatable: true,
        description:
          "Label under the desktop icon. The file extension picks the placeholder glyph.",
        tooltip: true,
      }),
      url: field.text("URL", {
        required: true,
        description: "Direct file URL. Double-clicking the icon starts the download.",
        tooltip: true,
      }),
    },
  },
  {
    name: "desktop_media_item",
    display_name: "Desktop media",
    group: "Pages",
    icon: "block-image",
    color: "#316ac5",
    preview_field: "name",
    schema: {
      name: field.text("Name", {
        required: true,
        translatable: true,
        description: "Title bar of the window. Also searchable.",
        tooltip: true,
      }),
      file: field.asset("File", ["images", "videos"], {
        allow_external_url: true,
        description: "Image or native video. Prefer this over a pasted URL.",
        tooltip: true,
      }),
      url: field.text("URL", {
        description:
          "Direct image or mp4 URL when the file is not a Storyblok asset. YouTube and Vimeo stay in the regular Video blok.",
        tooltip: true,
      }),
      width: field.options("Width", inlineOptions.desktopMediaWidth, { default_value: "400" }),
    },
  },
  {
    name: "post_image",
    display_name: "Post Image / Video",
    group: "Pages",
    icon: "block-image",
    color: "#ec4899",
    preview_field: "alt",
    schema: {
      image: field.asset("Image or Video", ["images", "videos"], {
        required: true,
        description: "A video plays muted and looping in the post's frame.",
        tooltip: true,
      }),
      alt: field.text("Alt Text", { translatable: true }),
      fit: field.options(
        "Fit",
        [
          { name: "Fill (cropped to the frame)", value: "cover" },
          { name: "Fit (whole image, bars in the page colour)", value: "contain" },
        ],
        {
          default_value: "cover",
          description:
            "Fit keeps the file untouched and letterboxes it; the lightbox shows it without bars.",
          tooltip: true,
        },
      ),
    },
  },
  {
    name: "post",
    display_name: "Feed Post",
    group: "Pages",
    is_root: true,
    icon: "block-image",
    color: "#ec4899",
    preview_field: "caption",
    schema: {
      caption: field.textarea("Caption", { translatable: true }),
      date: field.datetime("Date", {
        description: "Sorts the feed, newest first. The publish endpoint sets it to now.",
        tooltip: true,
      }),
      format: field.options(
        "Format",
        [
          { name: "Square (1:1)", value: "1/1" },
          { name: "Portrait (4:5)", value: "4/5" },
          { name: "Original (ratio of the first image)", value: "original" },
        ],
        {
          default_value: "1/1",
          description: "One frame for every image of the post, so a carousel does not jump.",
          tooltip: true,
        },
      ),
      images: field.bloks("Images", { whitelist: ["post_image"] }),
      music: field.bloks("Music", { whitelist: ["music_player"], maximum: 1 }),
    },
  },
  {
    name: "work",
    display_name: "Work Page",
    group: "Pages",
    is_root: true,
    icon: "block-suitcase",
    color: "#f59e0b",
    preview_field: "title",
    schema: {
      body: field.bloks("Body"),
      title: field.text("Title", { translatable: true }),
      description: field.richtext("Description", { translatable: true }),
      images: field.multiasset("Featured Images", ["images", "videos"], {
        allow_external_url: true,
      }),
      video_posters: field.multiasset("Video Posters", ["images"], {
        description:
          "One picture per video in Featured Images, in their order. It stands in the frame until the video plays, so the card shows at once instead of an empty frame.",
        tooltip: true,
      }),
      tags: field.datasourceMulti("Tags", WORK_TAG_DATASOURCE_SLUG, {
        description:
          "What this work is about. Drives the chips on the card, the work-list filter, related work and search ranking. Separate from the story's Storyblok tags, which decide whether it lands under Projects or Websites.",
        tooltip: true,
      }),
      date: field.datetime("Date"),
      date_end: field.datetime("End Date"),
      link: field.multilink("Link"),
      external_only: field.boolean("External Only", "false", {
        description: "Links straight to the external URL instead of an on-site detail page.",
        tooltip: true,
      }),
      show_in_app: field.boolean("Show in iOS-App", "true", {
        description: "Lists this work in the app's work list. Off leaves it in the sidebar only.",
        tooltip: true,
      }),
      accentColor: field.text("Project Accent Color", {
        description:
          "Hex colour (#RGB or #RRGGBB). Tints the iOS liquid-glass chrome and the site chrome on this work page — preview badge, card arrow, selection.",
        tooltip: true,
        regex: "^(#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3}))?$",
        max_length: 7,
      }),
      downloads: {
        ...field.bloks("Downloads", { whitelist: ["download_item"] }),
        description:
          "Files scattered across the work page as Windows XP–style desktop icons. Double-click an icon to download.",
        tooltip: true,
      },
      desktop_media: {
        ...field.bloks("Desktop media", { whitelist: ["desktop_media_item"] }),
        description:
          "Images and native videos scattered on the work page as draggable windows, next to the Downloads icons. Separate from in-flow image / video bloks.",
        tooltip: true,
      },
      isDark: field.boolean("Dark Mode"),
      ...tabbed("Scaling", "scaling", {
        scaleWithViewport: field.boolean("Scale With Viewport", "false", {
          description:
            "Build the layout once at the design widths below; the whole page then scales with the browser like an image instead of reflowing. Browser zoom no longer enlarges the text on this page.",
          tooltip: true,
        }),
        designWidth: field.number("Design Width · Desktop", {
          default_value: "1440",
          description: "Viewport width, in px, the desktop layout (1024px and up) is composed at.",
          tooltip: true,
        }),
        designWidthTablet: field.number("Design Width · Tablet", {
          default_value: "834",
          description: "Viewport width, in px, the tablet layout (768–1023px) is composed at.",
          tooltip: true,
        }),
        designWidthMobile: field.number("Design Width · Mobile", {
          default_value: "390",
          description: "Viewport width, in px, the phone layout (below 768px) is composed at.",
          tooltip: true,
        }),
      }),
      ...seoTab({
        schema_type: field.options(
          "Schema Type",
          [
            { name: "Creative Work", value: "CreativeWork" },
            { name: "Visual Artwork", value: "VisualArtwork" },
            { name: "Website", value: "WebSite" },
            { name: "Software Application", value: "SoftwareApplication" },
            { name: "Music Recording", value: "MusicRecording" },
          ],
          {
            default_value: "CreativeWork",
            description:
              "What the structured data calls this work. Website and Software Application name the Link as the work's own URL.",
            tooltip: true,
          },
        ),
      }),
    },
  },
];
