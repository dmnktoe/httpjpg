import { signUpload } from "./api";
import type { CropRect } from "./crop";

export interface PreparedFile {
  blob: Blob;
  filename: string;
  width?: number;
  height?: number;
}

const MAX_SIDE = 4096;
const JPEG_QUALITY = 0.92;
// Formats that may carry transparency besides PNG, which always stays a PNG. A JPEG would turn
// their clear pixels black, so they go up as PNG when they have any.
const MAY_BE_TRANSPARENT = new Set(["image/webp", "image/avif"]);

export async function prepareImage(
  file: File,
  name: string,
  rect?: CropRect,
): Promise<PreparedFile> {
  if (file.type === "image/gif") {
    return { blob: file, filename: `${name}.gif` };
  }
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const source = rect ?? { x: 0, y: 0, width: bitmap.width, height: bitmap.height };
  const scale = Math.min(1, MAX_SIDE / Math.max(source.width, source.height));
  const width = Math.max(1, Math.round(source.width * scale));
  const height = Math.max(1, Math.round(source.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context?.drawImage(bitmap, source.x, source.y, source.width, source.height, 0, 0, width, height);
  bitmap.close();
  const isPng =
    file.type === "image/png" ||
    (MAY_BE_TRANSPARENT.has(file.type) && hasTransparency(context, width, height));
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, isPng ? "image/png" : "image/jpeg", JPEG_QUALITY),
  );
  if (!blob) {
    throw new Error("The browser could not encode the picture");
  }
  return { blob, filename: `${name}.${isPng ? "png" : "jpg"}`, width, height };
}

function hasTransparency(
  context: CanvasRenderingContext2D | null,
  width: number,
  height: number,
): boolean {
  const pixels = context?.getImageData(0, 0, width, height).data;
  if (!pixels) {
    return false;
  }
  for (let alpha = 3; alpha < pixels.length; alpha += 4) {
    if ((pixels[alpha] as number) < 255) {
      return true;
    }
  }
  return false;
}

export function prepareFile(file: File, name: string): PreparedFile {
  const extension = /\.([a-z0-9]+)$/i.exec(file.name)?.[1]?.toLowerCase() ?? "bin";
  return { blob: file, filename: `${name}.${extension}` };
}

export type UploadedFile = { assetId: number } | { url: string };

export async function uploadFile(prepared: PreparedFile): Promise<UploadedFile> {
  const signed = await signUpload({
    filename: prepared.filename,
    ...(prepared.width && prepared.height
      ? { width: prepared.width, height: prepared.height }
      : {}),
  });
  if ("method" in signed) {
    // Unlike Storyblok's storage the bucket sends CORS headers, so a refusal can be read here.
    const response = await fetch(signed.uploadUrl, {
      method: signed.method,
      headers: signed.headers,
      body: prepared.blob,
    }).catch(() => null);
    if (!response?.ok) {
      throw new Error("the video bucket did not take the upload");
    }
    return { url: signed.url };
  }
  const form = new FormData();
  for (const [key, value] of Object.entries(signed.fields)) {
    form.append(key, value);
  }
  form.append("file", prepared.blob, prepared.filename);
  await fetch(signed.uploadUrl, { method: "POST", body: form, mode: "no-cors" });
  return { assetId: signed.id };
}
