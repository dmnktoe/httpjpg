import { getProcessedImage } from "./image-processing";

export const imagePreset = {
  og: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "1200x630/smart", focus ?? "", "") : "",
  /** Height `0` is auto in Storyblok's image service. Used in nav previews. */
  thumb: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "200x0", focus ?? "", "") : "",
  avatar: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "192x192/smart", focus ?? "", "") : "",
  blur: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "20x0", focus ?? "", "") : "",
  /** Matches the top of `DEFAULT_RESPONSIVE_WIDTHS`, so a lightbox usually hits the cache. */
  full: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "2560x0", focus ?? "", "") : "",
};
