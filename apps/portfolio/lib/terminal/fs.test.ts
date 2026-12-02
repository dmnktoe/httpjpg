import type { WorkItem } from "@/lib/queries/work";

import { promptPath, resolvePath, type TerminalFs, toTerminalFs } from "./fs";

function work(overrides: Partial<WorkItem>): WorkItem {
  return {
    id: overrides.slug ?? "id",
    slug: "slug",
    title: "Title",
    isDraft: false,
    isExternal: false,
    ...overrides,
  };
}

const FS: TerminalFs = {
  projects: [{ name: "sync", title: "Sync", href: "/work/sync", external: false }],
  websites: [],
  pages: [{ name: "cv", title: "CV", href: "/cv", external: false }],
};

describe("toTerminalFs", () => {
  it("files published work by slug and drops drafts", () => {
    const fs = toTerminalFs(
      [
        work({ slug: "sync", title: "Sync", date: "2023-04-01" }),
        work({ slug: "wip", isDraft: true }),
      ],
      [],
      [],
    );

    expect(fs.projects).toEqual([
      { name: "sync", title: "Sync", href: "/work/sync", external: false, date: "2023-04-01" },
    ]);
  });

  it("names an external work after its title and links out", () => {
    const fs = toTerminalFs(
      [],
      [work({ slug: "https://healform.de", title: "Healform Ärzte", isExternal: true })],
      [],
    );

    expect(fs.websites[0]).toMatchObject({
      name: "healform-arzte",
      href: "https://healform.de",
      external: true,
    });
  });

  it("names pages after their path and keeps names unique", () => {
    const fs = toTerminalFs(
      [],
      [],
      [
        { name: "CV", href: "/cv" },
        { name: "Feed", href: "/feed/" },
        { name: "Instagram", href: "https://instagram.com/x", isExternal: true },
        { name: "Again", href: "/cv" },
      ],
    );

    expect(fs.pages.map((page) => page.name)).toEqual(["cv", "feed", "instagram", "cv-2"]);
  });
});

describe("resolvePath", () => {
  it("walks folders, parents and home", () => {
    expect(resolvePath(FS, null, "projects")).toEqual({ kind: "dir", dir: "projects" });
    expect(resolvePath(FS, "projects", "..")).toEqual({ kind: "home" });
    expect(resolvePath(FS, "projects", "sync")).toMatchObject({ kind: "entry", dir: "projects" });
    expect(resolvePath(FS, "pages", "../projects/sync/")).toMatchObject({ kind: "entry" });
    expect(resolvePath(FS, "pages", "~/projects")).toEqual({ kind: "dir", dir: "projects" });
    expect(resolvePath(FS, "pages", "/Users/guest")).toEqual({ kind: "home" });
    expect(resolvePath(FS, null, "README.md")).toEqual({ kind: "readme" });
  });

  it("knows nothing deeper than a work and nothing it does not hold", () => {
    expect(resolvePath(FS, null, "projects/sync/more")).toBeNull();
    expect(resolvePath(FS, null, "projects/missing")).toBeNull();
    expect(resolvePath(FS, null, "music")).toBeNull();
  });
});

describe("promptPath", () => {
  it("shows the folder under home", () => {
    expect(promptPath(null)).toBe("~");
    expect(promptPath("websites")).toBe("~/websites");
  });
});
