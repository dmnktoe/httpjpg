import { getProcessedImage } from "./image-processing";

export const imagePreset = {
  og: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "1200x630/smart", focus ?? "", "") : "",
  // Storyblok's image service reads height `0` as auto.
  thumb: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "200x0", focus ?? "", "") : "",
  avatar: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "192x192/smart", focus ?? "", "") : "",
  blur: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "20x0", focus ?? "", "") : "",
  // A step of `DEFAULT_RESPONSIVE_WIDTHS`, so a still that also stands in the slideshow is a cache hit.
  poster: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "1280x0", focus ?? "", "") : "",
  // This matches the top of `DEFAULT_RESPONSIVE_WIDTHS`, so a lightbox usually hits the cache.
  full: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "2560x0", focus ?? "", "") : "",
};
