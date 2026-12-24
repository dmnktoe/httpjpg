"use client";

import type { CSSProperties, ImgHTMLAttributes } from "react";
import { forwardRef, useEffect, useRef, useState } from "react";
import { css, cx } from "styled-system/css";
import type { SystemStyleObject } from "styled-system/types";

import { Box } from "../box/box";
import {
  CopyrightLabel,
  type CopyrightPosition,
  isInlineCopyright,
} from "../copyright-label/copyright-label";
import { MediaSkeleton } from "../media-skeleton/media-skeleton";

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "css"> {
  src: string;
  alt: string;
  aspectRatio?: string;
  objectFit?: "cover" | "contain" | "fill" | "none" | "scale-down";
  copyright?: string;
  copyrightSource?: string;
  copyrightPosition?: CopyrightPosition;
  blurOnLoad?: boolean;
  blurDataURL?: string;
  fetchPriority?: "auto" | "high" | "low";
  srcSet?: string;
  sizes?: string;
  css?: SystemStyleObject;
}

export const Image = forwardRef<HTMLDivElement, ImageProps>(
  (
    {
      src,
      alt,
      aspectRatio,
      objectFit = "cover",
      copyright,
      copyrightSource,
      copyrightPosition = "inline-white",
      blurOnLoad = false,
      blurDataURL,
      fetchPriority = "auto",
      srcSet,
      sizes,
      className,
      style,
      css: cssProp,
      onLoad,
      ...props
    },
    ref,
  ) => {
    const blurUp = blurOnLoad && fetchPriority !== "high";
    const usesPlaceholder = blurUp && Boolean(blurDataURL);
    const [isInView, setIsInView] = useState(!usesPlaceholder);
    const [highResLoaded, setHighResLoaded] = useState(false);
    const imgRef = useRef<HTMLImageElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const currentSrcRef = useRef<string>("");

    useEffect(() => {
      if (!usesPlaceholder) {
        return;
      }
      const container = containerRef.current;
      if (!container) {
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setIsInView(true);
              observer.disconnect();
            }
          }
        },
        { rootMargin: "50px" },
      );
      observer.observe(container);
      return () => observer.disconnect();
    }, [usesPlaceholder]);

    useEffect(() => {
      if (!isInView) {
        return;
      }
      const img = imgRef.current;
      if (img?.complete && img.naturalHeight !== 0) {
        setHighResLoaded(true);
      }
    }, [isInView, src, srcSet]);

    if (!src) {
      return null;
    }

    const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
      if (currentSrcRef.current === src) {
        setHighResLoaded(true);
      }
      onLoad?.(e);
    };

    const showBlur = blurUp && !highResLoaded && blurDataURL;
    const showSkeleton = blurUp && !blurDataURL;
    const hasCredit = Boolean(copyright || copyrightSource);
    const inline = hasCredit && isInlineCopyright(copyrightPosition);

    return (
      <>
        <Box
          ref={(node: HTMLDivElement | null) => {
            if (typeof ref === "function") {
              ref(node);
            } else if (ref) {
              ref.current = node;
            }
            containerRef.current = node;
          }}
          css={{
            position: "relative",
            display: "block",
            overflow: "hidden",
            aspectRatio: aspectRatio ? "var(--media-ratio)" : undefined,
            width: aspectRatio ? "100%" : undefined,
            ...cssProp,
          }}
          style={aspectRatio ? ({ "--media-ratio": aspectRatio } as CSSProperties) : undefined}
        >
          {showSkeleton && <MediaSkeleton visible={!highResLoaded} />}

          {showBlur && (
            <img
              src={blurDataURL}
              alt=""
              aria-hidden="true"
              className={css({
                position: "absolute",
                inset: 0,
                zIndex: 1,
                width: "100%",
                height: "100%",
                filter: "blur(20px)",
                transform: "scale(1.1)",
                transition: "opacity 0.3s ease-in-out",
                pointerEvents: "none",
                objectFit: "cover",
              })}
              style={{ opacity: highResLoaded ? 0 : 1 }}
            />
          )}

          <img
            ref={(node) => {
              if (node) {
                imgRef.current = node;
                currentSrcRef.current = isInView ? src : blurDataURL || src;
              }
            }}
            src={isInView ? src : blurDataURL || src}
            srcSet={isInView ? srcSet : undefined}
            sizes={isInView && srcSet ? autoSizes(sizes, props.loading, aspectRatio) : undefined}
            alt={alt}
            decoding="async"
            fetchPriority={fetchPriority}
            className={cx(
              css({
                display: "block",
                width: "100%",
                height: "100%",
                transition: "opacity 0.3s ease-in-out",
              }),
              className,
            )}
            style={{
              objectFit,
              ...style,
              opacity: blurUp && !highResLoaded ? 0 : 1,
            }}
            onLoad={handleLoad}
            onError={() => setHighResLoaded(true)}
            {...props}
          />

          {inline && (
            <CopyrightLabel
              text={copyright}
              source={copyrightSource}
              position={copyrightPosition}
            />
          )}
        </Box>

        {hasCredit && copyrightPosition === "below" && (
          <CopyrightLabel text={copyright} source={copyrightSource} position="below" />
        )}
      </>
    );
  },
);

Image.displayName = "Image";

function autoSizes(
  sizes: string | undefined,
  loading: ImageProps["loading"],
  aspectRatio: string | undefined,
): string | undefined {
  const hasFixedFrame = Boolean(aspectRatio) && aspectRatio !== "auto";
  if (!sizes || !hasFixedFrame || loading !== "lazy" || /^auto\b/.test(sizes)) {
    return sizes;
  }
  return `auto, ${sizes}`;
}
