import { r2Config, r2KeyOf } from "@/lib/integrations/r2";

/**
 * A post may link a file by URL only when the feed uploaded it to its own
 * bucket: anything else would let the publish token pin arbitrary URLs on the
 * site. Returns the refusal, or `null` when every URL is the bucket's.
 */
export function foreignUrlMessage(urls: string[]): string | null {
  if (!urls.length) {
    return null;
  }
  const r2 = r2Config();
  if (!r2) {
    return "Uploads by URL need the video bucket, which is not configured on this deployment";
  }
  return urls.every((url) => r2KeyOf(r2, url) !== null)
    ? null
    : "url must be a video uploaded through /api/feed/assets";
}
