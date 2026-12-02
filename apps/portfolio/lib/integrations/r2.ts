import { createHash, createHmac, randomBytes } from "node:crypto";

import { env } from "@httpjpg/env";

/** Feed videos: Storyblok stores them only with a credit card; clients PUT straight to R2. */
export interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  /** The public origin of the bucket, e.g. `https://cdn.httpjpg.com`. */
  publicUrl: string;
}

export interface SignedR2Upload {
  uploadUrl: string;
  method: "PUT";
  headers: Record<string, string>;
  /** Public URL once uploaded. */
  url: string;
}

const KEY_PREFIX = "feed/";
const UPLOAD_EXPIRES_SECONDS = 15 * 60;
const DELETE_EXPIRES_SECONDS = 60;
const R2_TIMEOUT_MS = 20_000;

const VIDEO_TYPES: Record<string, string> = {
  mp4: "video/mp4",
  m4v: "video/x-m4v",
  mov: "video/quicktime",
  webm: "video/webm",
};

export function r2Config(): R2Config | null {
  const accountId = env.R2_ACCOUNT_ID;
  const accessKeyId = env.R2_ACCESS_KEY_ID;
  const secretAccessKey = env.R2_SECRET_ACCESS_KEY;
  const bucket = env.R2_BUCKET;
  const publicUrl = env.R2_PUBLIC_URL?.replace(/\/+$/, "");
  return accountId && accessKeyId && secretAccessKey && bucket && publicUrl
    ? { accountId, accessKeyId, secretAccessKey, bucket, publicUrl }
    : null;
}

export function missingR2Env(): string[] {
  const values = {
    R2_ACCOUNT_ID: env.R2_ACCOUNT_ID,
    R2_ACCESS_KEY_ID: env.R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY: env.R2_SECRET_ACCESS_KEY,
    R2_BUCKET: env.R2_BUCKET,
    R2_PUBLIC_URL: env.R2_PUBLIC_URL,
  };
  return Object.entries(values)
    .filter(([, value]) => !value)
    .map(([name]) => name);
}

export function videoContentType(filename: string): string | null {
  const extension = /\.([a-z0-9]+)$/i.exec(filename)?.[1]?.toLowerCase() ?? "";
  return VIDEO_TYPES[extension] ?? null;
}

export function signR2Upload(
  config: R2Config,
  filename: string,
  now: Date = new Date(),
): SignedR2Upload {
  const contentType = videoContentType(filename) ?? "application/octet-stream";
  const key = `${KEY_PREFIX}${now.toISOString().slice(0, 10).replace(/-/g, "")}-${randomBytes(6).toString("hex")}-${filename}`;
  return {
    uploadUrl: presignR2(config, "PUT", key, UPLOAD_EXPIRES_SECONDS, now),
    method: "PUT",
    headers: { "Content-Type": contentType },
    url: `${config.publicUrl}/${encodeKey(key)}`,
  };
}

export function r2KeyOf(config: R2Config, url: string): string | null {
  const base = `${config.publicUrl}/`;
  if (!url.startsWith(base)) {
    return null;
  }
  let key: string;
  try {
    key = decodeURIComponent(url.slice(base.length).split(/[?#]/)[0] ?? "");
  } catch {
    return null;
  }
  return key.startsWith(KEY_PREFIX) && !key.includes("..") && key.length > KEY_PREFIX.length
    ? key
    : null;
}

export async function deleteR2Object(config: R2Config, key: string): Promise<void> {
  const response = await fetch(presignR2(config, "DELETE", key, DELETE_EXPIRES_SECONDS), {
    method: "DELETE",
    signal: AbortSignal.timeout(R2_TIMEOUT_MS),
  });
  // R2 answers 204 for a deleted key and for one that was never there.
  if (!response.ok) {
    throw new Error(`R2 DELETE ${key} failed (${response.status})`);
  }
}

function presignR2(
  config: R2Config,
  method: string,
  key: string,
  expires: number,
  now: Date = new Date(),
): string {
  return presignUrl({
    method,
    host: `${config.accountId}.r2.cloudflarestorage.com`,
    path: `/${encodeSegment(config.bucket)}/${encodeKey(key)}`,
    region: "auto",
    service: "s3",
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
    expires,
    now,
  });
}

export interface PresignInput {
  method: string;
  host: string;
  /** Already URI-encoded, starting with `/`. */
  path: string;
  region: string;
  service: string;
  accessKeyId: string;
  secretAccessKey: string;
  expires: number;
  now: Date;
}

/** AWS Signature Version 4, query-string form: signs the host only and leaves the payload unsigned. */
export function presignUrl(input: PresignInput): string {
  const amzDate = input.now
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
  const day = amzDate.slice(0, 8);
  const scope = `${day}/${input.region}/${input.service}/aws4_request`;
  const query = new Map<string, string>([
    ["X-Amz-Algorithm", "AWS4-HMAC-SHA256"],
    ["X-Amz-Credential", `${input.accessKeyId}/${scope}`],
    ["X-Amz-Date", amzDate],
    ["X-Amz-Expires", String(input.expires)],
    ["X-Amz-SignedHeaders", "host"],
  ]);
  const canonicalQuery = [...query.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([name, value]) => `${encodeSegment(name)}=${encodeSegment(value)}`)
    .join("&");
  const canonicalRequest = [
    input.method,
    input.path,
    canonicalQuery,
    `host:${input.host}\n`,
    "host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonicalRequest)].join("\n");
  const signingKey = [day, input.region, input.service, "aws4_request"].reduce<Buffer | string>(
    (key, part) => hmac(key, part),
    `AWS4${input.secretAccessKey}`,
  );
  const signature = hmac(signingKey, stringToSign).toString("hex");
  return `https://${input.host}${input.path}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

function encodeKey(key: string): string {
  return key.split("/").map(encodeSegment).join("/");
}

/** RFC 3986 encoding, as SigV4 wants it: only unreserved characters stay. */
function encodeSegment(value: string): string {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function hmac(key: Buffer | string, value: string): Buffer {
  return createHmac("sha256", key).update(value, "utf8").digest();
}
