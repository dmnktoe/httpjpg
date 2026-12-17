import { getProcessedImage } from "./image-processing";

export const imagePreset = {
  og: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "1200x630/smart", focus ?? "", "") : "",
  thumb: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "200x0", focus ?? "", "") : "",
  avatar: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "192x192/smart", focus ?? "", "") : "",
  blur: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "20x0", focus ?? "", "") : "",
  poster: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "1280x0", focus ?? "", "") : "",
  full: (filename: string | undefined, focus?: string): string =>
    filename ? getProcessedImage(filename, "2560x0", focus ?? "", "") : "",
};
