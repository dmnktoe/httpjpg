import { CONSOLE_BANNER, type TerminalTone } from "@httpjpg/ui";

import {
  README_FILE,
  resolvePath,
  TERMINAL_DIRS,
  type TerminalDir,
  type TerminalEntry,
  type TerminalFs,
} from "./fs";

export interface ShellSegment {
  text: string;
  tone?: TerminalTone;
  link?: ShellLink;
}

export type ShellLine = ShellSegment[];

export interface ShellLink {
  title: string;
  href: string;
  external: boolean;
}

export type ShellEffect =
  | { type: "clear" }
  | { type: "open"; link: ShellLink }
  | { type: "ask"; question: string }
  | { type: "find"; query: string }
  | { type: "close" }
  | { type: "tilt" };

export interface ShellState {
  cwd: TerminalDir | null;
  history: string[];
  links: ShellLink[];
}

export interface ShellContext {
  fs: TerminalFs;
  now: Date;
  bootedAt: Date;
  version?: string;
  askEnabled: boolean;
}

export interface ShellResult {
  lines: ShellLine[];
  effect?: ShellEffect;
  cwd?: TerminalDir | null;
}

export const SHELL_COMMANDS = [
  "ask",
  "cat",
  "cd",
  "clear",
  "date",
  "echo",
  "exit",
  "find",
  "help",
  "history",
  "ls",
  "neofetch",
  "open",
  "pwd",
  "sudo",
  "uname",
  "whoami",
] as const;

export function runCommand(input: string, state: ShellState, context: ShellContext): ShellResult {
  const [name = "", ...args] = parseArgs(input);
  switch (name) {
    case "":
      return { lines: [] };
    case "help":
      return { lines: help(context.askEnabled) };
    case "ls":
      return ls(args, state, context);
    case "cd":
      return cd(args[0], state, context);
    case "pwd":
      return text(`/Users/guest${state.cwd ? `/${state.cwd}` : ""}`);
    case "cat":
      return cat(args[0], state, context);
    case "open":
      return open(args[0], state, context);
    case "find":
    case "grep":
    case "search":
      return args.length
        ? { lines: [], effect: { type: "find", query: args.join(" ") } }
        : error(`usage: ${name} <words>`);
    case "ask":
      if (!context.askEnabled) {
        return error("bash: ask: command not found");
      }
      return args.length
        ? { lines: [], effect: { type: "ask", question: args.join(" ") } }
        : error('usage: ask "your question"');
    case "clear":
      return { lines: [], effect: { type: "clear" } };
    case "history":
      return {
        lines: state.history.map((entry, index) => [
          { text: `${String(index + 1).padStart(5)}  ${entry}` },
        ]),
      };
    case "date":
      return text(bashDate(context.now));
    case "echo":
      return text(args.join(" "));
    case "whoami":
      return text("guest");
    case "uname":
      return text(args.includes("-a") ? UNAME_ALL : "Darwin");
    case "neofetch":
      return { lines: neofetch(context) };
    case "sudo":
      return {
        lines: [
          [{ text: "[sudo] password for guest: ", tone: "dim" }],
          [{ text: "guest is not in the sudoers file.  This incident will be reported." }],
        ],
      };
    case "rm":
      return rm(args);
    case "exit":
    case "logout":
      return {
        lines: [[{ text: "logout" }], [{ text: "[Process completed]", tone: "dim" }]],
        effect: { type: "close" },
      };
    default:
      return error(`bash: ${name}: command not found`);
  }
}

export function parseArgs(input: string): string[] {
  const args: string[] = [];
  let current = "";
  let quote: string | null = null;
  let started = false;
  for (const char of input.trim()) {
    if (quote) {
      if (char === quote) {
        quote = null;
      } else {
        current += char;
      }
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      started = true;
      continue;
    }
    if (/\s/.test(char)) {
      if (started) {
        args.push(current);
        current = "";
        started = false;
      }
      continue;
    }
    current += char;
    started = true;
  }
  if (started) {
    args.push(current);
  }
  return args;
}

export function bashDate(now: Date): string {
  const part = dateParts(now, { timeZoneName: "short" });
  return `${part("weekday")} ${part("month")} ${part("day").padStart(2)} ${part("hour")}:${part("minute")}:${part("second")} ${part("timeZoneName")} ${part("year")}`;
}

export function lastLogin(now: Date): string {
  const part = dateParts(now, {});
  return `Last login: ${part("weekday")} ${part("month")} ${part("day").padStart(2)} ${part("hour")}:${part("minute")}:${part("second")} on ttys001`;
}

export function entryLink(entry: TerminalEntry): ShellLink {
  return { title: entry.title, href: entry.href, external: entry.external };
}

function ls(args: string[], state: ShellState, context: ShellContext): ShellResult {
  const long = args.some((arg) => arg.startsWith("-") && arg.includes("l"));
  const path = args.find((arg) => !arg.startsWith("-"));
  const node = path === undefined ? cwdNode(state.cwd) : resolvePath(context.fs, state.cwd, path);
  if (!node) {
    return error(`ls: ${path}: No such file or directory`);
  }
  if (node.kind === "readme") {
    return text(README_FILE);
  }
  if (node.kind === "entry") {
    return { lines: [[entryName(node.entry)]] };
  }
  if (node.kind === "home") {
    const dirs = TERMINAL_DIRS.map((dir) => ({ text: `${dir}/`, tone: "accent" as const }));
    if (long) {
      return {
        lines: [
          ...TERMINAL_DIRS.map((dir) => [
            {
              text: `drwxr-xr-x  ${String(context.fs[dir].length).padStart(3)}  `,
              tone: "dim" as const,
            },
            { text: `${dir}/`, tone: "accent" as const },
          ]),
          [{ text: "-rw-r--r--    1  ", tone: "dim" }, { text: README_FILE }],
        ],
      };
    }
    return { lines: [joinColumns([...dirs, { text: README_FILE }])] };
  }
  const entries = context.fs[node.dir];
  if (entries.length === 0) {
    return { lines: [] };
  }
  if (long) {
    const width = Math.max(...entries.map((entry) => entry.name.length));
    return {
      lines: entries.map((entry) => [
        { text: `${yearMonth(entry.date)}  `, tone: "dim" },
        entryName(entry),
        { text: `${" ".repeat(width - entry.name.length + 2)}${entry.title}`, tone: "dim" },
      ]),
    };
  }
  return { lines: [joinColumns(entries.map(entryName))] };
}

function cd(path: string | undefined, state: ShellState, context: ShellContext): ShellResult {
  if (path === undefined || path === "~") {
    return { lines: [], cwd: null };
  }
  if (path === "/") {
    return error("bash: cd: /: Permission denied");
  }
  const node = resolvePath(context.fs, state.cwd, path);
  if (!node) {
    return error(`bash: cd: ${path}: No such file or directory`);
  }
  if (node.kind === "entry" || node.kind === "readme") {
    return error(`bash: cd: ${path}: Not a directory`);
  }
  return { lines: [], cwd: node.kind === "home" ? null : node.dir };
}

function cat(path: string | undefined, state: ShellState, context: ShellContext): ShellResult {
  if (path === undefined) {
    return error("usage: cat <file>");
  }
  const node = resolvePath(context.fs, state.cwd, path);
  if (!node) {
    return error(`cat: ${path}: No such file or directory`);
  }
  if (node.kind === "home" || node.kind === "dir") {
    return error(`cat: ${path}: Is a directory`);
  }
  if (node.kind === "readme") {
    return { lines: readme(context.askEnabled) };
  }
  const { entry } = node;
  return {
    lines: [
      [{ text: "title  ", tone: "dim" }, { text: entry.title }],
      ...(entry.date
        ? [[{ text: "date   ", tone: "dim" as const }, { text: yearMonth(entry.date) }]]
        : []),
      [
        { text: "link   ", tone: "dim" },
        { text: entry.href, link: entryLink(entry) },
        ...(entry.external ? [{ text: " ↗", tone: "dim" as const }] : []),
      ],
    ],
  };
}

function open(target: string | undefined, state: ShellState, context: ShellContext): ShellResult {
  if (target === undefined) {
    return error("usage: open <file | number>");
  }
  if (/^\d+$/.test(target)) {
    const link = state.links[Number(target) - 1];
    return link ? opening(link) : error(`open: ${target}: no such result — try find or ask first`);
  }
  const node = resolvePath(context.fs, state.cwd, target);
  if (!node) {
    return error(`The file ${target} does not exist.`);
  }
  if (node.kind === "readme") {
    return { lines: readme(context.askEnabled) };
  }
  if (node.kind !== "entry") {
    return error(`open: ${target}: is a folder — try ls ${target}`);
  }
  return opening(entryLink(node.entry));
}

function opening(link: ShellLink): ShellResult {
  return {
    lines: [[{ text: `opening ${link.title}${link.external ? " ↗" : ""}…`, tone: "dim" }]],
    effect: { type: "open", link },
  };
}

function rm(args: string[]): ShellResult {
  const recursive = args.some((arg) => /^-[a-z]*r/i.test(arg));
  const targets = args.filter((arg) => !arg.startsWith("-"));
  if (recursive && targets.some((target) => ["/", "~", "*", "/*", "."].includes(target))) {
    return {
      lines: [
        [{ text: "removing everything…", tone: "dim" }],
        [{ text: "just kidding. this disk is read-only." }],
      ],
      effect: { type: "tilt" },
    };
  }
  return error(`rm: ${targets[0] ?? "missing operand"}: Read-only file system`);
}

function neofetch(context: ShellContext): ShellLine[] {
  const { fs } = context;
  const works = fs.projects.length + fs.websites.length;
  const minutes = Math.max(
    0,
    Math.floor((context.now.getTime() - context.bootedAt.getTime()) / 60000),
  );
  const info: [string, string][] = [
    ["os", `httpjpg ${context.version ?? "dev"}`],
    ["kernel", "Darwin 10.8.0 (snow leopard)"],
    ["shell", "bash 3.2"],
    ["works", `${works} (${fs.projects.length} projects · ${fs.websites.length} websites)`],
    ["pages", String(fs.pages.length)],
    ["uptime", minutes === 1 ? "1 min" : `${minutes} mins`],
  ];
  return [
    ...CONSOLE_BANNER.replace(/^\n+|\n+$/g, "")
      .split("\n")
      .map((row) => [{ text: row, tone: "accent" as const }]),
    [{ text: "guest", tone: "accent" }, { text: "@httpjpg" }],
    ...info.map(([key, value]) => [
      { text: key.padEnd(8), tone: "accent" as const },
      { text: value },
    ]),
  ];
}

function help(askEnabled: boolean): ShellLine[] {
  const rows: [string, string][] = [
    ["ls [-l] [folder]", "list the work"],
    ["cd <folder>", "go into projects, websites or pages"],
    ["cat <file>", "print a file"],
    ["open <file | n>", "open a work, a page or a numbered result"],
    ["find <words>", "search everything"],
    ...(askEnabled ? [["ask <question>", "ask about the work"] as [string, string]] : []),
    ["clear · history", "tidy up, look back"],
    ["date · whoami · neofetch", "the usual"],
    ["exit", "back into the dock"],
  ];
  return [
    [{ text: "GNU bash, version 3.2 — httpjpg edition", tone: "dim" }],
    ...rows.map(([usage, what]) => [
      { text: `  ${usage.padEnd(26)}`, tone: "accent" as const },
      { text: what },
    ]),
    [{ text: "tab completes, ↑ ↓ walk the history.", tone: "dim" }],
  ];
}

function readme(askEnabled: boolean): ShellLine[] {
  return [
    [{ text: "# httpjpg", tone: "accent" }],
    [{ text: "the same work as the site, as files." }],
    [{ text: "" }],
    [{ text: "  ls projects", tone: "accent" }, { text: "        what is in there" }],
    [{ text: "  cat projects/<name>", tone: "accent" }, { text: " a work's card" }],
    [{ text: "  open projects/<name>", tone: "accent" }, { text: " go there" }],
    ...(askEnabled
      ? [
          [
            { text: '  ask "…"', tone: "accent" as const },
            { text: "            ask me anything about it" },
          ],
        ]
      : []),
  ];
}

function cwdNode(cwd: TerminalDir | null) {
  return cwd ? { kind: "dir" as const, dir: cwd } : { kind: "home" as const };
}

function entryName(entry: TerminalEntry): ShellSegment {
  return { text: entry.name, link: entryLink(entry) };
}

function joinColumns(segments: ShellSegment[]): ShellLine {
  return segments.flatMap((segment, index) =>
    index === 0 ? [segment] : [{ text: "  " }, segment],
  );
}

function yearMonth(date: string | undefined): string {
  return date?.slice(0, 7) || "———————";
}

function text(value: string): ShellResult {
  return { lines: [[{ text: value }]] };
}

function error(value: string): ShellResult {
  return { lines: [[{ text: value, tone: "error" }]] };
}

function dateParts(now: Date, extra: Intl.DateTimeFormatOptions) {
  const parts = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    year: "numeric",
    ...extra,
  }).formatToParts(now);
  return (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
}

const UNAME_ALL =
  "Darwin httpjpg.local 10.8.0 Darwin Kernel Version 10.8.0: Tue Jun  7 16:33:36 PDT 2011; root:xnu-1504.15.3~1/RELEASE_I386 i386";
