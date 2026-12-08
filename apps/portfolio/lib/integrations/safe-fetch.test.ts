// @vitest-environment node
import { isHttpUrl, isPrivateAddress } from "./safe-fetch";

describe("isHttpUrl", () => {
  it("accepts http and https", () => {
    expect(isHttpUrl("https://example.com/x")?.hostname).toBe("example.com");
    expect(isHttpUrl("http://example.com")?.hostname).toBe("example.com");
  });

  it("rejects other protocols, credentials and garbage", () => {
    expect(isHttpUrl("file:///etc/passwd")).toBeNull();
    expect(isHttpUrl("javascript:alert(1)")).toBeNull();
    expect(isHttpUrl("https://user:pass@example.com")).toBeNull();
    expect(isHttpUrl("nope")).toBeNull();
  });
});

describe("isPrivateAddress", () => {
  it("flags loopback, link-local, RFC1918 and CGNAT ranges", () => {
    for (const ip of [
      "127.0.0.1",
      "10.1.2.3",
      "172.16.0.1",
      "172.31.255.255",
      "192.168.1.1",
      "169.254.169.254",
      "100.64.0.1",
      "0.0.0.0",
      "198.18.0.1",
      "224.0.0.1",
      "::1",
      "::",
      "fd00::1",
      "fe80::1",
      "::ffff:127.0.0.1",
    ]) {
      expect(isPrivateAddress(ip)).toBe(true);
    }
  });

  it("allows public addresses", () => {
    expect(isPrivateAddress("93.184.216.34")).toBe(false);
    expect(isPrivateAddress("172.32.0.1")).toBe(false);
    expect(isPrivateAddress("2606:4700::1")).toBe(false);
    expect(isPrivateAddress("192.0.0.1")).toBe(true);
    expect(isPrivateAddress("198.19.1.1")).toBe(true);
  });

  it("treats malformed input as private", () => {
    expect(isPrivateAddress("1.2.3")).toBe(true);
  });

  it("flags fc/fe ipv6 unique-local and link-local ranges", () => {
    expect(isPrivateAddress("fc00::1")).toBe(true);
    expect(isPrivateAddress("fe90::1")).toBe(true);
    expect(isPrivateAddress("fea0::1")).toBe(true);
    expect(isPrivateAddress("feb0::1")).toBe(true);
  });
});
