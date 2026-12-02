import type { TerminalFs } from "./fs";
import {
  bashDate,
  lastLogin,
  parseArgs,
  runCommand,
  type ShellContext,
  type ShellLine,
  type ShellState,
} from "./shell";

const FS: TerminalFs = {
  projects: [
    {
      name: "sync",
      title: "WP Sync",
      href: "/work/sync",
      external: false,
      date: "2023-04-12 00:00",
    },
    { name: "atlas", title: "Atlas", href: "/work/atlas", external: false },
  ],
  websites: [{ name: "healform", title: "Healform", href: "https://healform.de", external: true }],
  pages: [{ name: "cv", title: "CV", href: "/cv", external: false }],
};

const NOW = new Date("2026-12-02T18:51:07Z");

function context(overrides: Partial<ShellContext> = {}): ShellContext {
  return {
    fs: FS,
    now: NOW,
    bootedAt: new Date("2026-12-02T18:49:07Z"),
    version: "v2.19.0",
    askEnabled: true,
    ...overrides,
  };
}

function state(overrides: Partial<ShellState> = {}): ShellState {
  return { cwd: null, history: [], links: [], ...overrides };
}

function run(input: string, stateOverrides: Partial<ShellState> = {}, contextOverrides = {}) {
  return runCommand(input, state(stateOverrides), context(contextOverrides));
}

function textOf(lines: ShellLine[]): string {
  return lines.map((line) => line.map((segment) => segment.text).join("")).join("\n");
}

describe("runCommand", () => {
  it("lists home, a folder and a long listing", () => {
    expect(textOf(run("ls").lines)).toBe("projects/  websites/  pages/  README.md");
    expect(textOf(run("ls", { cwd: "projects" }).lines)).toBe("sync  atlas");
    expect(textOf(run("ls -l projects").lines)).toBe(
      "2023-04  sync   WP Sync\n———————  atlas  Atlas",
    );
    expect(textOf(run("ls -la").lines)).toContain("drwxr-xr-x    2  projects/");
    expect(run("ls nope").lines[0]?.[0]).toEqual({
      text: "ls: nope: No such file or directory",
      tone: "error",
    });
  });

  it("links what it lists", () => {
    const [line] = run("ls websites").lines;
    expect(line?.[0]?.link).toEqual({
      title: "Healform",
      href: "https://healform.de",
      external: true,
    });
  });

  it("changes directory and refuses what is not one", () => {
    expect(run("cd projects").cwd).toBe("projects");
    expect(run("cd ..", { cwd: "projects" }).cwd).toBeNull();
    expect(run("cd", { cwd: "pages" }).cwd).toBeNull();
    expect(textOf(run("cd /").lines)).toBe("bash: cd: /: Permission denied");
    expect(textOf(run("cd projects/sync").lines)).toBe("bash: cd: projects/sync: Not a directory");
    expect(textOf(run("cd music").lines)).toBe("bash: cd: music: No such file or directory");
    expect(textOf(run("pwd", { cwd: "pages" }).lines)).toBe("/Users/guest/pages");
  });

  it("prints a work's card and the readme", () => {
    const card = run("cat sync", { cwd: "projects" }).lines;
    expect(textOf(card)).toBe("title  WP Sync\ndate   2023-04\nlink   /work/sync");
    expect(card[2]?.[1]?.link?.href).toBe("/work/sync");
    expect(textOf(run("cat README.md").lines)).toContain("# httpjpg");
    expect(textOf(run("cat projects").lines)).toBe("cat: projects: Is a directory");
  });

  it("opens a work, a page or a numbered result", () => {
    expect(run("open projects/sync").effect).toEqual({
      type: "open",
      link: { title: "WP Sync", href: "/work/sync", external: false },
    });
    expect(
      run("open 2", { links: [FS.pages[0] as never, { title: "B", href: "/b", external: false }] })
        .effect,
    ).toEqual({
      type: "open",
      link: { title: "B", href: "/b", external: false },
    });
    expect(textOf(run("open 3").lines)).toBe("open: 3: no such result — try find or ask first");
    expect(textOf(run("open pages").lines)).toBe("open: pages: is a folder — try ls pages");
    expect(textOf(run("open nowhere").lines)).toBe("The file nowhere does not exist.");
  });

  it("hands find and ask on as effects", () => {
    expect(run('find "type script"').effect).toEqual({ type: "find", query: "type script" });
    expect(run("grep sync").effect).toEqual({ type: "find", query: "sync" });
    expect(run('ask "what did you do in 2023?"').effect).toEqual({
      type: "ask",
      question: "what did you do in 2023?",
    });
    expect(textOf(run("ask").lines)).toBe('usage: ask "your question"');
  });

  it("has no ask where the site has none", () => {
    expect(textOf(run("ask hi", {}, { askEnabled: false }).lines)).toBe(
      "bash: ask: command not found",
    );
    expect(textOf(run("help", {}, { askEnabled: false }).lines)).not.toContain("ask <question>");
  });

  it("knows the usual and the jokes", () => {
    expect(textOf(run("whoami").lines)).toBe("guest");
    expect(textOf(run("echo hello  world").lines)).toBe("hello world");
    expect(textOf(run("history", { history: ["ls", "cd projects"] }).lines)).toBe(
      "    1  ls\n    2  cd projects",
    );
    expect(textOf(run("sudo rm x").lines)).toContain("not in the sudoers file");
    expect(run("rm -rf /").effect).toEqual({ type: "tilt" });
    expect(textOf(run("rm README.md").lines)).toBe("rm: README.md: Read-only file system");
    expect(run("exit").effect).toEqual({ type: "close" });
    expect(run("clear").effect).toEqual({ type: "clear" });
    expect(textOf(run("uname").lines)).toBe("Darwin");
    expect(textOf(run("vim").lines)).toBe("bash: vim: command not found");
    expect(run("   ").lines).toEqual([]);
  });

  it("tells about the system", () => {
    const text = textOf(run("neofetch").lines);
    expect(text).toContain("os      httpjpg v2.19.0");
    expect(text).toContain("works   3 (2 projects · 1 websites)");
    expect(text).toContain("uptime  2 mins");
  });
});

describe("parseArgs", () => {
  it("keeps quoted words together", () => {
    expect(parseArgs(`ask "what is 'this'?"  now`)).toEqual(["ask", "what is 'this'?", "now"]);
    expect(parseArgs("echo ''")).toEqual(["echo", ""]);
    expect(parseArgs("  ")).toEqual([]);
  });
});

describe("dates", () => {
  it("writes them as bash does", () => {
    const zoned = { timeZone: "UTC" };
    const original = Intl.DateTimeFormat;
    const spy = vi.spyOn(Intl, "DateTimeFormat").mockImplementation(function inUtc(
      locale?: string | string[],
      options?: Intl.DateTimeFormatOptions,
    ) {
      return new original(locale, { ...options, ...zoned });
    } as typeof Intl.DateTimeFormat);

    expect(bashDate(NOW)).toBe("Wed Dec  2 18:51:07 UTC 2026");
    expect(lastLogin(NOW)).toBe("Last login: Wed Dec  2 18:51:07 on ttys001");
    spy.mockRestore();
  });
});
