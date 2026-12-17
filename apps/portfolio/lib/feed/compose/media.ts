import { type CropInput, cropRect, formatRatio, isCropped } from "./crop";

export interface ComposerMedia {
  key: string;
  uid?: string;
  file?: File;
  previewUrl: string;
  kind: "image" | "video";
  width?: number;
  height?: number;
  fit: "cover" | "contain";
  alt: string;
  zoom: number;
  offsetX: number;
  offsetY: number;
}

export type MediaAction =
  | { type: "add"; items: ComposerMedia[] }
  | { type: "remove"; key: string }
  | { type: "move"; from: number; to: number }
  | { type: "update"; key: string; patch: Partial<ComposerMedia> };

export const MAX_MEDIA = 20;

const VIDEO_FILE = /\.(mp4|m4v|mov|webm)$/i;
const MEDIA_FILE = /\.(jpe?g|png|webp|gif|avif|mp4|m4v|mov|webm)$/i;

export function mediaReducer(state: ComposerMedia[], action: MediaAction): ComposerMedia[] {
  switch (action.type) {
    case "add":
      return [...state, ...action.items].slice(0, MAX_MEDIA);
    case "remove":
      return state.filter((item) => item.key !== action.key);
    case "move": {
      if (
        action.from === action.to ||
        !state[action.from] ||
        action.to < 0 ||
        action.to >= state.length
      ) {
        return state;
      }
      const next = [...state];
      const [moved] = next.splice(action.from, 1);
      next.splice(action.to, 0, moved as ComposerMedia);
      return next;
    }
    case "update":
      return state.map((item) => (item.key === action.key ? { ...item, ...action.patch } : item));
  }
}

// A picture is drawn again before it goes up, so any image the browser decodes will do. A video
// goes up as it is, under its own extension, so only those the site's upload route takes.
export function isMediaFile(file: Pick<File, "name" | "type">): boolean {
  if (isVideoFile(file)) {
    return VIDEO_FILE.test(file.name);
  }
  return file.type.startsWith("image/") || MEDIA_FILE.test(file.name);
}

export function isVideoFile(file: Pick<File, "name" | "type">): boolean {
  return file.type.startsWith("video/") || VIDEO_FILE.test(file.name);
}

export function newMedia(file: File, key: string, previewUrl: string): ComposerMedia {
  return {
    key,
    file,
    previewUrl,
    kind: isVideoFile(file) ? "video" : "image",
    fit: "cover",
    alt: "",
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
  };
}

export function existingMedia(image: {
  uid: string;
  src: string;
  fit: "cover" | "contain";
  alt: string;
}): ComposerMedia {
  return {
    key: image.uid,
    uid: image.uid,
    previewUrl: image.src,
    kind: VIDEO_FILE.test(image.src) ? "video" : "image",
    fit: image.fit,
    alt: image.alt,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
  };
}

export function mediaCrop(
  media: ComposerMedia,
  format: string,
  first?: ComposerMedia,
): CropInput | null {
  if (!canCrop(media, format)) {
    return null;
  }
  const input: CropInput = {
    width: media.width as number,
    height: media.height as number,
    ratio: formatRatio(format, first),
    zoom: media.zoom,
    offsetX: media.offsetX,
    offsetY: media.offsetY,
  };
  return isCropped(input) ? input : null;
}

export function canCrop(media: ComposerMedia, format: string): boolean {
  return Boolean(
    media.file &&
    media.kind === "image" &&
    media.fit === "cover" &&
    format !== "original" &&
    media.width &&
    media.height &&
    media.file.type !== "image/gif",
  );
}

export function bakedRect(media: ComposerMedia, format: string, first?: ComposerMedia) {
  const crop = mediaCrop(media, format, first);
  return crop ? cropRect(crop) : undefined;
}
