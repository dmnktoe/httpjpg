"use client";

import {
  assetAspectRatio,
  assetDimensions,
  getResponsiveImage,
  imagePreset,
  isVideoAsset,
  type SbPostData,
  type SbPostImageData,
} from "@httpjpg/storyblok-utils";
import {
  Box,
  FeedPost,
  type FeedPostImage,
  Lightbox,
  type LightboxEntry,
  useClientNow,
  useFeedAuthor,
  useLightbox,
  useLightboxEntry,
  useLightboxGallery,
} from "@httpjpg/ui";
import { memo, type MouseEvent } from "react";

import { editableAttrs } from "../../lib/use-blok";
import { SbMusicPlayer } from "../music-player/SbMusicPlayer";
import {
  captionHeadline,
  isPlainClick,
  parsePostDate,
  postDay,
  relativePostDate,
  rememberFeedOrigin,
} from "./lib";

export interface SbPostProps {
  blok: SbPostData;
  /** Post permalink: images and date open it; without one, an image opens the lightbox. */
  href?: string;
  /** `sizes` hint for the images. Defaults to the feed grid's columns. */
  sizes?: string;
}

export const SbPost = memo(function SbPost({ blok, href, sizes }: SbPostProps) {
  const gallery = useLightboxGallery();
  const viewer = useLightbox();
  const images = (blok.images ?? []).filter((item) => Boolean(item.image?.filename));
  const entries = href
    ? []
    : images
        .filter((item) => !isVideoAsset(item.image))
        .map((item) => toLightboxEntry(item, blok.caption));
  const music = blok.music?.[0];
  const author = useFeedAuthor();
  const relativeDate = useRelativeDate(blok.date);

  if (!images.length && !music?.src) {
    return null;
  }

  const handleImageClick = (index: number) => {
    const position = entries.findIndex((entry) => entry.id === images[index]?._uid);
    const entry = entries[position];
    if (!entry) {
      return;
    }
    if (gallery) {
      gallery.openAt(entry.id);
      return;
    }
    viewer.openAt(position);
  };

  const handleClickCapture = (event: MouseEvent<HTMLElement>) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (link && isPlainClick(event)) {
      rememberFeedOrigin(new URL(link.href).pathname, window.history.length);
    }
  };

  return (
    <Box {...editableAttrs(blok)} onClickCapture={href ? handleClickCapture : undefined}>
      <FeedPost
        images={images.map((item) => toFeedImage(item, blok.caption))}
        ratio={postRatio(blok, images)}
        caption={blok.caption?.trim() || undefined}
        date={relativeDate ?? postDay(blok.date)}
        dateTime={postDay(blok.date)}
        href={href}
        sizes={sizes}
        author={author ?? undefined}
        cover={music?.artwork || undefined}
        onImageClick={handleImageClick}
      >
        {music?.src ? <SbMusicPlayer blok={music} /> : null}
      </FeedPost>
      {entries.map((entry) => (
        <PostLightboxEntry key={entry.id} entry={entry} />
      ))}
      {!gallery && entries.length > 0 && (
        <Lightbox
          open={viewer.open}
          items={entries}
          index={viewer.index}
          onClose={viewer.close}
          onIndexChange={viewer.setIndex}
        />
      )}
    </Box>
  );
});

SbPost.displayName = "SbPost";

function PostLightboxEntry({ entry }: { entry: LightboxEntry }) {
  useLightboxEntry(entry);
  return null;
}

const TILE_WIDTHS = [640, 960, 1280, 1920];
const PLACEHOLDER_WIDTH = TILE_WIDTHS[0];

function toFeedImage(item: SbPostImageData, caption: string | undefined): FeedPostImage {
  if (isVideoAsset(item.image)) {
    return {
      id: item._uid,
      src: item.image.filename,
      alt: imageAlt(item, caption),
      fit: item.fit === "contain" ? "contain" : "cover",
      video: true,
    };
  }
  const { src, srcSet } = getResponsiveImage(item.image.filename, {
    widths: TILE_WIDTHS,
    focus: item.image.focus || "",
  });
  return {
    id: item._uid,
    src,
    srcSet: srcSet || undefined,
    alt: imageAlt(item, caption),
    fit: item.fit === "contain" ? "contain" : "cover",
  };
}

function toLightboxEntry(item: SbPostImageData, caption: string | undefined): LightboxEntry {
  return {
    id: item._uid,
    src: imagePreset.full(item.image.filename, item.image.focus),
    placeholder: getResponsiveImage(item.image.filename, {
      widths: [PLACEHOLDER_WIDTH],
      focus: item.image.focus || "",
    }).src,
    ...assetDimensions(item.image),
    alt: imageAlt(item, caption),
    caption: caption?.trim() || undefined,
    copyright: item.image.copyright || undefined,
    copyrightSource: item.image.source || undefined,
  };
}

function imageAlt(item: SbPostImageData, caption: string | undefined): string {
  return item.alt || item.image.alt || item.image.title || captionHeadline(caption) || "";
}

function postRatio(blok: SbPostData, images: SbPostImageData[]): string {
  if (blok.format === "original") {
    return assetAspectRatio(images[0]?.image) ?? "1/1";
  }
  return blok.format || "1/1";
}

function useRelativeDate(date: string | undefined): string | null {
  const now = useClientNow();
  const parsed = now ? parsePostDate(date) : null;
  return parsed ? relativePostDate(parsed, now) : null;
}
