// @vitest-environment node

import { type AskEvent, readAskStream } from "./ask-stream";

function toStream(chunks: string[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
      }
      controller.close();
    },
  });
}

async function collect(chunks: string[]): Promise<AskEvent[]> {
  const events: AskEvent[] = [];
  for await (const event of readAskStream(toStream(chunks))) {
    events.push(event);
  }
  return events;
}

const SOURCES_LINE = `${JSON.stringify({
  type: "sources",
  sources: [{ title: "Demo", href: "/work/demo" }],
})}\n`;

describe("readAskStream", () => {
  it("yields each NDJSON event in order", async () => {
    const events = await collect([
      SOURCES_LINE,
      `${JSON.stringify({ type: "delta", text: "Hi" })}\n`,
      `${JSON.stringify({ type: "delta", text: " there" })}\n`,
    ]);

    expect(events).toEqual([
      { type: "sources", sources: [{ title: "Demo", href: "/work/demo" }] },
      { type: "delta", text: "Hi" },
      { type: "delta", text: " there" },
    ]);
  });

  it("reassembles a line split across chunks", async () => {
    const line = `${JSON.stringify({ type: "delta", text: "whole" })}\n`;

    const events = await collect([line.slice(0, 9), line.slice(9, 20), line.slice(20)]);

    expect(events).toEqual([{ type: "delta", text: "whole" }]);
  });

  it("yields a trailing line that has no newline", async () => {
    const events = await collect([JSON.stringify({ type: "delta", text: "last" })]);

    expect(events).toEqual([{ type: "delta", text: "last" }]);
  });

  it("skips malformed lines", async () => {
    const events = await collect([
      "{not json\n",
      `${JSON.stringify({ type: "delta", text: "kept" })}\n`,
    ]);

    expect(events).toEqual([{ type: "delta", text: "kept" }]);
  });

  it("skips lines with an unknown type or a non-string delta", async () => {
    const events = await collect([
      `${JSON.stringify({ type: "mystery" })}\n`,
      `${JSON.stringify({ type: "delta", text: 42 })}\n`,
    ]);

    expect(events).toEqual([]);
  });

  it("keeps how long a busy model asked to wait", async () => {
    const events = await collect([
      `${JSON.stringify({ type: "error", error: "ai_busy", retryAfter: 12 })}\n`,
      `${JSON.stringify({ type: "error", error: "ai_busy", retryAfter: "soon" })}\n`,
    ]);

    expect(events).toEqual([
      { type: "error", error: "ai_busy", retryAfter: 12 },
      { type: "error", error: "ai_busy" },
    ]);
  });

  it("defaults a blank error code", async () => {
    const events = await collect([`${JSON.stringify({ type: "error" })}\n`]);

    expect(events).toEqual([{ type: "error", error: "ai_failed" }]);
  });

  it("defaults missing sources to an empty list", async () => {
    const events = await collect([`${JSON.stringify({ type: "sources" })}\n`]);

    expect(events).toEqual([{ type: "sources", sources: [] }]);
  });

  it("yields a navigate action", async () => {
    const events = await collect([
      `${JSON.stringify({
        type: "action",
        action: { type: "navigate", href: "/work/demo", title: "Demo", kind: "work" },
      })}\n`,
    ]);

    expect(events).toEqual([
      {
        type: "action",
        action: { type: "navigate", href: "/work/demo", title: "Demo", kind: "work" },
      },
    ]);
  });

  it("defaults an unrecognised action kind to page", async () => {
    const events = await collect([
      `${JSON.stringify({
        type: "action",
        action: { type: "navigate", href: "/about", title: "About" },
      })}\n`,
    ]);

    expect(events[0]).toMatchObject({ action: { kind: "page" } });
  });

  it("drops an action pointing off-site", async () => {
    const events = await collect([
      `${JSON.stringify({
        type: "action",
        action: { type: "navigate", href: "https://evil.example/x", title: "Elsewhere" },
      })}\n`,
      `${JSON.stringify({
        type: "action",
        action: { type: "navigate", href: "//evil.example/x", title: "Elsewhere" },
      })}\n`,
    ]);

    expect(events).toEqual([]);
  });

  it("drops a malformed action", async () => {
    const events = await collect([
      `${JSON.stringify({ type: "action" })}\n`,
      `${JSON.stringify({ type: "action", action: { type: "navigate", href: "/x" } })}\n`,
    ]);

    expect(events).toEqual([]);
  });

  it("ignores blank lines", async () => {
    const events = await collect(["\n\n", `${JSON.stringify({ type: "delta", text: "x" })}\n`]);

    expect(events).toEqual([{ type: "delta", text: "x" }]);
  });

  it("returns nothing for an empty body", async () => {
    await expect(collect([])).resolves.toEqual([]);
  });
});
