import { imagePreset } from "./image-presets";
import { getResponsiveImage } from "./image-processing";

interface ImageLike {
  filename?: string;
  alt?: string;
  title?: string;
  copyright?: string;
  source?: string;
  focus?: string;
  content_type?: string;
}

interface SlideshowImageLike {
  url: string;
  alt: string;
  copyright?: string;
  copyrightSource?: string;
  focus?: string;
  videoUrl?: string;
  videoPoster?: string;
  srcSet?: string;
}

const VIDEO_EXT = /\.(mp4|m4v|webm|ogg|mov|avi|mkv)(\?|$)/i;

export function isVideoAsset(asset: Pick<ImageLike, "filename" | "content_type">): boolean {
  return Boolean(asset.content_type?.startsWith("video/") || VIDEO_EXT.test(asset.filename || ""));
}

export function toSlideshowImage(
  asset: ImageLike,
  fallbackAlt: string,
  poster?: ImageLike,
): SlideshowImageLike {
  const isVideo = isVideoAsset(asset);
  if (isVideo) {
    return {
      url: "",
      alt: asset.alt || asset.title || fallbackAlt,
      copyright: asset.copyright,
      copyrightSource: asset.source,
      focus: asset.focus,
      videoUrl: asset.filename,
      videoPoster: imagePreset.poster(poster?.filename, poster?.focus) || undefined,
    };
  }
  const { src, srcSet } = getResponsiveImage(asset.filename || "", { focus: asset.focus });
  return {
    url: src,
    alt: asset.alt || asset.title || fallbackAlt,
    copyright: asset.copyright,
    copyrightSource: asset.source,
    focus: asset.focus,
    srcSet: srcSet || undefined,
  };
}

export function toSlideshowImages(
  assets: ImageLike[],
  fallbackAlt: string,
  posters: ImageLike[] = [],
): SlideshowImageLike[] {
  let videos = 0;
  return assets.map((asset) =>
    toSlideshowImage(asset, fallbackAlt, isVideoAsset(asset) ? posters[videos++] : undefined),
  );
}

const ASSET_DIMENSIONS = /\/f\/\d+\/(\d+)x(\d+)\//;

export interface AssetDimensions {
  width: number;
  height: number;
}

export function assetDimensions(
  asset: Pick<ImageLike, "filename"> | undefined,
): AssetDimensions | undefined {
  const match = ASSET_DIMENSIONS.exec(asset?.filename || "");
  const width = Number(match?.[1]);
  const height = Number(match?.[2]);
  return width && height ? { width, height } : undefined;
}

export function toDimension(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return value;
  }
  if (typeof value === "string") {
    const parsed = Number.parseInt(value, 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return undefined;
}

export function assetAspectRatio(
  asset: Pick<ImageLike, "filename"> | undefined,
): string | undefined {
  const dimensions = assetDimensions(asset);
  return dimensions ? `${dimensions.width}/${dimensions.height}` : undefined;
}

export function firstImage<T extends Pick<ImageLike, "filename" | "content_type">>(
  assets: ReadonlyArray<T> | undefined,
): T | undefined {
  if (!assets?.length) {
    return undefined;
  }
  return assets.find((asset) => Boolean(asset.filename) && !isVideoAsset(asset));
}

export function firstImageFilename(
  assets: ReadonlyArray<Pick<ImageLike, "filename" | "content_type">> | undefined,
): string | undefined {
  return firstImage(assets)?.filename;
}
