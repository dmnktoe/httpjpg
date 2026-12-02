import { completeInput } from "./complete";
import type { TerminalFs } from "./fs";

const FS: TerminalFs = {
  projects: [
    { name: "sync", title: "Sync", href: "/work/sync", external: false },
    { name: "synth", title: "Synth", href: "/work/synth", external: false },
    { name: "atlas", title: "Atlas", href: "/work/atlas", external: false },
  ],
  websites: [],
  pages: [],
};

describe("completeInput", () => {
  it("completes a command", () => {
    expect(completeInput("neo", null, FS, true)).toEqual({ value: "neofetch ", options: [] });
    expect(completeInput("a", null, FS, false)).toEqual({ value: "a", options: [] });
  });

  it("completes folders and files", () => {
    expect(completeInput("cd pro", null, FS, true)).toEqual({ value: "cd projects/", options: [] });
    expect(completeInput("cat READ", null, FS, true)).toEqual({
      value: "cat README.md ",
      options: [],
    });
    expect(completeInput("open projects/at", null, FS, true)).toEqual({
      value: "open projects/atlas ",
      options: [],
    });
    expect(completeInput("cat at", "projects", FS, true)).toEqual({
      value: "cat atlas ",
      options: [],
    });
  });

  it("goes as far as the names agree, then lists them", () => {
    expect(completeInput("open projects/s", null, FS, true)).toEqual({
      value: "open projects/syn",
      options: [],
    });
    expect(completeInput("open projects/syn", null, FS, true)).toEqual({
      value: "open projects/syn",
      options: ["sync", "synth"],
    });
  });

  it("offers cd only folders", () => {
    expect(completeInput("cd ", null, FS, true).options).toEqual([
      "projects/",
      "websites/",
      "pages/",
    ]);
    expect(completeInput("cd projects/s", null, FS, true)).toEqual({
      value: "cd projects/s",
      options: [],
    });
  });
});
