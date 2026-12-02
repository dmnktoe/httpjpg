import type { NavItem } from "@httpjpg/ui";

import type { WorkItem } from "@/lib/queries/work";

export interface TerminalEntry {
  name: string;
  title: string;
  href: string;
  external: boolean;
  date?: string;
}

export interface TerminalFs {
  projects: TerminalEntry[];
  websites: TerminalEntry[];
  pages: TerminalEntry[];
}

export const TERMINAL_DIRS = ["projects", "websites", "pages"] as const;

export type TerminalDir = (typeof TERMINAL_DIRS)[number];

export const README_FILE = "README.md";

export type TerminalNode =
  | { kind: "home" }
  | { kind: "dir"; dir: TerminalDir }
  | { kind: "entry"; dir: TerminalDir; entry: TerminalEntry }
  | { kind: "readme" };

export function toTerminalFs(
  projects: WorkItem[],
  websites: WorkItem[],
  pages: NavItem[],
): TerminalFs {
  return {
    projects: uniqueNames(projects.filter((work) => !work.isDraft).map(workEntry)),
    websites: uniqueNames(websites.filter((work) => !work.isDraft).map(workEntry)),
    pages: uniqueNames(pages.map(pageEntry)),
  };
}

export function isTerminalDir(name: string): name is TerminalDir {
  return (TERMINAL_DIRS as readonly string[]).includes(name);
}

export function resolvePath(
  fs: TerminalFs,
  cwd: TerminalDir | null,
  path: string,
): TerminalNode | null {
  const absolute = path.startsWith("~") || path.startsWith("/Users/guest");
  const rest = path.replace(/^\/Users\/guest/, "").replace(/^~/, "");
  const stack: string[] = absolute || !cwd ? [] : [cwd];
  for (const part of rest.split("/")) {
    if (!part || part === ".") {
      continue;
    }
    if (part === "..") {
      stack.pop();
      continue;
    }
    stack.push(part);
  }

  const [first, second, ...more] = stack;
  if (more.length > 0) {
    return null;
  }
  if (first === undefined) {
    return { kind: "home" };
  }
  if (!isTerminalDir(first)) {
    return second === undefined && first === README_FILE ? { kind: "readme" } : null;
  }
  if (second === undefined) {
    return { kind: "dir", dir: first };
  }
  const entry = fs[first].find((candidate) => candidate.name === second);
  return entry ? { kind: "entry", dir: first, entry } : null;
}

export function promptPath(cwd: TerminalDir | null): string {
  return cwd ? `~/${cwd}` : "~";
}

function workEntry(work: WorkItem): TerminalEntry {
  const external = work.isExternal;
  return {
    name: external ? slugify(work.title) : work.slug,
    title: work.title,
    href: external ? work.slug : `/work/${work.slug}`,
    external,
    date: work.date,
  };
}

function pageEntry(page: NavItem): TerminalEntry {
  const path = page.href.replace(/^https?:\/\/[^/]+/, "").replace(/\/+$/, "");
  const last = path.split("/").filter(Boolean).pop();
  return {
    name: (page.isExternal ? undefined : last) || slugify(page.name) || "home",
    title: page.name,
    href: page.href,
    external: Boolean(page.isExternal),
  };
}

function uniqueNames(entries: TerminalEntry[]): TerminalEntry[] {
  const seen = new Map<string, number>();
  return entries.map((entry) => {
    const count = (seen.get(entry.name) ?? 0) + 1;
    seen.set(entry.name, count);
    return count === 1 ? entry : { ...entry, name: `${entry.name}-${count}` };
  });
}

function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
