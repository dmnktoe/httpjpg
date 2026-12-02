// @vitest-environment node
import { beforeEach, vi } from "vitest";

const { envObj } = vi.hoisted(() => ({
  envObj: {} as Record<string, string | undefined>,
}));

vi.mock("@httpjpg/env", () => ({ env: envObj }));

import {
  deleteR2Object,
  presignUrl,
  type R2Config,
  missingR2Env,
  r2Config,
  r2KeyOf,
  signR2Upload,
  videoContentType,
} from "./r2";

const CONFIG: R2Config = {
  accountId: "acc",
  accessKeyId: "AKID",
  secretAccessKey: "secret",
  bucket: "media",
  publicUrl: "https://cdn.test",
};

beforeEach(() => {
  for (const key of Object.keys(envObj)) {
    delete envObj[key];
  }
});

describe("presignUrl", () => {
  it("matches the presigned URL of AWS's own SigV4 example", () => {
    // https://docs.aws.amazon.com/AmazonS3/latest/API/sigv4-query-string-auth.html
    const url = presignUrl({
      method: "GET",
      host: "examplebucket.s3.amazonaws.com",
      path: "/test.txt",
      region: "us-east-1",
      service: "s3",
      accessKeyId: "AKIAIOSFODNN7EXAMPLE",
      secretAccessKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
      expires: 86400,
      now: new Date("2013-05-24T00:00:00Z"),
    });

    expect(url).toBe(
      "https://examplebucket.s3.amazonaws.com/test.txt" +
        "?X-Amz-Algorithm=AWS4-HMAC-SHA256" +
        "&X-Amz-Credential=AKIAIOSFODNN7EXAMPLE%2F20130524%2Fus-east-1%2Fs3%2Faws4_request" +
        "&X-Amz-Date=20130524T000000Z" +
        "&X-Amz-Expires=86400" +
        "&X-Amz-SignedHeaders=host" +
        "&X-Amz-Signature=aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404",
    );
  });
});

describe("r2Config", () => {
  it("is null until every value is set", () => {
    envObj.R2_ACCOUNT_ID = "acc";
    envObj.R2_ACCESS_KEY_ID = "AKID";
    envObj.R2_SECRET_ACCESS_KEY = "secret";
    envObj.R2_BUCKET = "media";
    expect(r2Config()).toBeNull();

    envObj.R2_PUBLIC_URL = "https://cdn.test/";
    expect(r2Config()).toEqual(CONFIG);
  });
});

describe("missingR2Env", () => {
  it("names the settings a deployment still lacks", () => {
    envObj.R2_ACCOUNT_ID = "acc";
    envObj.R2_ACCESS_KEY_ID = "AKID";
    envObj.R2_SECRET_ACCESS_KEY = "secret";
    envObj.R2_BUCKET = undefined;
    envObj.R2_PUBLIC_URL = "https://cdn.test";
    expect(missingR2Env()).toEqual(["R2_BUCKET"]);

    envObj.R2_BUCKET = "media";
    expect(missingR2Env()).toEqual([]);
  });
});

describe("videoContentType", () => {
  it("knows the video files the composers send", () => {
    expect(videoContentType("post-1.mp4")).toBe("video/mp4");
    expect(videoContentType("clip.MOV")).toBe("video/quicktime");
    expect(videoContentType("post-1.jpg")).toBeNull();
  });
});

describe("signR2Upload", () => {
  it("signs a PUT into the feed folder of the bucket and says where the file will be", () => {
    const signed = signR2Upload(CONFIG, "post-1.mp4", new Date("2026-12-01T20:00:00Z"));

    expect(signed.method).toBe("PUT");
    expect(signed.headers).toEqual({ "Content-Type": "video/mp4" });
    expect(signed.url).toMatch(/^https:\/\/cdn\.test\/feed\/20261201-[0-9a-f]{12}-post-1\.mp4$/);
    const upload = new URL(signed.uploadUrl);
    expect(upload.host).toBe("acc.r2.cloudflarestorage.com");
    expect(upload.pathname).toBe(`/media/${new URL(signed.url).pathname.slice(1)}`);
    expect(upload.searchParams.get("X-Amz-Expires")).toBe("900");
    expect(upload.searchParams.get("X-Amz-Credential")).toBe("AKID/20261201/auto/s3/aws4_request");
    expect(upload.searchParams.get("X-Amz-Signature")).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("r2KeyOf", () => {
  it("reads the key of the feed's own uploads only", () => {
    expect(r2KeyOf(CONFIG, "https://cdn.test/feed/20261201-abc-post-1.mp4")).toBe(
      "feed/20261201-abc-post-1.mp4",
    );
    expect(r2KeyOf(CONFIG, "https://cdn.test/music/MEGA%20MASHUP.wav")).toBeNull();
    expect(r2KeyOf(CONFIG, "https://cdn.test/feed/")).toBeNull();
    expect(r2KeyOf(CONFIG, "https://cdn.test/feed/../music/a.wav")).toBeNull();
    expect(r2KeyOf(CONFIG, "https://elsewhere.test/feed/a.mp4")).toBeNull();
    expect(r2KeyOf(CONFIG, "https://cdn.test/feed/%E0%A4%A.mp4")).toBeNull();
  });
});

describe("deleteR2Object", () => {
  it("sends a signed DELETE for the key", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    await deleteR2Object(CONFIG, "feed/a b.mp4");

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(new URL(url).pathname).toBe("/media/feed/a%20b.mp4");
    expect(init.method).toBe("DELETE");
    vi.unstubAllGlobals();
  });

  it("throws when the bucket refuses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 403 })));

    await expect(deleteR2Object(CONFIG, "feed/a.mp4")).rejects.toThrow(
      "R2 DELETE feed/a.mp4 failed (403)",
    );
    vi.unstubAllGlobals();
  });
});
