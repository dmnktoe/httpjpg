import { Box } from "../box/box";
import { CopyrightLabel } from "../copyright-label/copyright-label";
import { ImageOverlay, type OverlayPattern } from "../image-overlay/image-overlay";
import { Image } from "../image/image";
import { Link } from "../link/link";
import type { SlideshowImage } from "./lib";
import { SlideshowVideoSlide } from "./slideshow-video-slide";

export interface SlideshowSlideProps {
  image: SlideshowImage;
  index: number;
  aspectRatio: string;
  isActive: boolean;
  blurOnLoad: boolean;
  loading: "eager" | "lazy";
  fetchPriority: "auto" | "high";
  sizes?: string;
  overlay: OverlayPattern;
  overlayInset: number;
  holdUntilEnded: boolean;
  onVideoDone: () => void;
  href?: string;
}

export function SlideshowSlide({
  image,
  index,
  aspectRatio,
  isActive,
  blurOnLoad,
  loading,
  fetchPriority,
  sizes,
  overlay,
  overlayInset,
  holdUntilEnded,
  onVideoDone,
  href,
}: SlideshowSlideProps) {
  return (
    <Box
      css={{
        position: "relative",
        w: "full",
        h: "full",
      }}
    >
      {image.videoUrl ? (
        <>
          <SlideshowVideoSlide
            videoUrl={image.videoUrl}
            videoPoster={image.videoPoster}
            priority={fetchPriority === "high"}
            aspectRatio={aspectRatio}
            holdUntilEnded={holdUntilEnded}
            isActive={isActive}
            onDone={onVideoDone}
          />
          {(image.copyright || image.copyrightSource) && (
            <CopyrightLabel
              text={image.copyright}
              source={image.copyrightSource}
              position={image.copyrightPosition || "inline-black"}
            />
          )}
        </>
      ) : (
        <Image
          src={image.url}
          srcSet={image.srcSet}
          sizes={sizes}
          alt={image.alt}
          aspectRatio={aspectRatio}
          objectFit="cover"
          copyright={image.copyright}
          copyrightSource={image.copyrightSource}
          copyrightPosition={image.copyrightPosition || "inline-white"}
          blurOnLoad={blurOnLoad}
          loading={loading}
          fetchPriority={fetchPriority}
        />
      )}
      {overlay !== "none" && !image.videoUrl && (
        <ImageOverlay
          pattern={overlay}
          seed={image.url || image.alt || `slide-${index}`}
          color="white"
          opacity={0.85}
          inset={overlayInset}
        />
      )}
      {href && (
        // Mouse and touch only: the caller names the same target in a text link beside the slides.
        <Link
          href={href}
          aria-hidden="true"
          tabIndex={-1}
          css={{ position: "absolute", inset: 0, zIndex: "docked" }}
        >
          {null}
        </Link>
      )}
    </Box>
  );
}
