"use client";

import type { SbImageData } from "@httpjpg/storyblok-utils";
import { extractPlainText, getResponsiveImage, imagePreset } from "@httpjpg/storyblok-utils";
import {
  Box,
  Image,
  ImageOverlay,
  Lightbox,
  type LightboxEntry,
  LightboxTrigger,
  useLightbox,
  useLightboxEntry,
  useLightboxGallery,
  useParallax,
} from "@httpjpg/ui";
import { memo } from "react";

import { filledFields, toNumber } from "../../lib/blok-fields";
import {
  editableAttrs,
  mergeBlokStyles,
  sizesFromWidths,
  spacingStyle,
  widthStyle,
} from "../../lib/use-blok";
import { SbCaption, type SbCaptionProps } from "../caption/SbCaption";

export interface SbImageProps {
  blok: SbImageData;
}

export const SbImage = memo(function SbImage({ blok }: SbImageProps) {
  const {
    image,
    alt,
    caption,
    aspectRatio,
    width = "100%",
    widthMd,
    widthLg,
    isLoadingEager,
    fetchPriority,
    blurOnLoad,
    copyrightPosition = "inline-white",
    overlay = "random",
    parallax,
    lightbox = false,
  } = filledFields(blok);
  const editable = editableAttrs(blok);
  const gallery = useLightboxGallery();
  const viewer = useLightbox();

  const parallaxSpeed = Math.min(Math.max(toNumber(parallax) ?? 0, 0), 0.4);
  const isParallax = parallaxSpeed > 0;
  const { ref: parallaxRef, offset } = useParallax<HTMLDivElement>({
    speed: parallaxSpeed,
    disabled: !isParallax,
  });
  const parallaxScale = 1 + parallaxSpeed * 2.4;
  const altText = alt || image?.alt || image?.title || "";
  const lightboxItem =
    lightbox && image?.filename ? lightboxItemFromImage(blok._uid, image, altText, caption) : null;

  useLightboxEntry(lightboxItem);

  if (!image?.filename) {
    return null;
  }

  const { src, srcSet } = getResponsiveImage(image.filename, {
    aspectRatio,
    focus: image.focus || "",
  });
  const sizes = sizesFromWidths({ width, widthMd, widthLg });
  const blurDataURL = blurOnLoad ? imagePreset.blur(image.filename, image.focus) : undefined;

  const imageEl = (
    <Image
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={altText}
      aspectRatio={aspectRatio}
      copyright={image.copyright || ""}
      copyrightSource={image.source || ""}
      copyrightPosition={copyrightPosition}
      blurOnLoad={blurOnLoad}
      blurDataURL={blurDataURL}
      loading={isLoadingEager ? "eager" : "lazy"}
      fetchPriority={fetchPriority}
    />
  );

  const media = mergeBlokStyles(
    widthStyle({ width, widthMd, widthLg }),
    spacingStyle(blok, { mb: "4" }),
  );

  return (
    <Box {...editable} css={media.css} style={media.style}>
      <Box css={{ position: "relative" }}>
        {isParallax ? (
          <Box css={{ overflow: "hidden" }}>
            <Box
              ref={parallaxRef}
              css={{ willChange: "transform" }}
              style={{ transform: `translate3d(0, ${offset}px, 0) scale(${parallaxScale})` }}
            >
              {imageEl}
            </Box>
          </Box>
        ) : (
          imageEl
        )}
        {overlay !== "none" && (
          <ImageOverlay pattern={overlay} seed={image.filename} color="currentColor" />
        )}
        {lightbox && (
          <LightboxTrigger
            label={altText ? `Open ${altText} at full size` : undefined}
            onClick={() => {
              if (gallery && lightboxItem) {
                gallery.openAt(lightboxItem.id);
                return;
              }
              viewer.openAt(0);
            }}
          />
        )}
      </Box>
      {!!caption?.content?.length && <SbCaption data={caption as SbCaptionProps["data"]} />}
      {lightbox && !gallery && lightboxItem && (
        <Lightbox
          open={viewer.open}
          items={[lightboxItem]}
          index={0}
          onClose={viewer.close}
          onIndexChange={viewer.setIndex}
        />
      )}
    </Box>
  );
});

SbImage.displayName = "SbImage";

interface LightboxImageAsset {
  filename: string;
  focus?: string;
  copyright?: string;
  source?: string;
}

function lightboxItemFromImage(
  id: string,
  image: LightboxImageAsset,
  altText: string,
  caption: SbImageData["caption"],
): LightboxEntry {
  return {
    id,
    src: imagePreset.full(image.filename, image.focus),
    alt: altText,
    caption: extractPlainText(caption) || undefined,
    copyright: image.copyright || undefined,
    copyrightSource: image.source || undefined,
  };
}
