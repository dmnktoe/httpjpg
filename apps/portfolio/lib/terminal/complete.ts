import { README_FILE, resolvePath, TERMINAL_DIRS, type TerminalDir, type TerminalFs } from "./fs";
import { SHELL_COMMANDS } from "./shell";

export interface Completion {
  value: string;
  options: string[];
}

export function completeInput(
  input: string,
  cwd: TerminalDir | null,
  fs: TerminalFs,
  askEnabled: boolean,
): Completion {
  const spaceAt = input.lastIndexOf(" ");
  if (spaceAt === -1) {
    const commands = SHELL_COMMANDS.filter((name) => askEnabled || name !== "ask");
    return complete(input, "", commands, " ");
  }

  const head = input.slice(0, spaceAt + 1);
  const word = input.slice(spaceAt + 1);
  const command = input.trimStart().split(/\s+/)[0];
  const slashAt = word.lastIndexOf("/");
  const folder = slashAt === -1 ? "" : word.slice(0, slashAt + 1);
  const partial = word.slice(slashAt + 1);
  const node = resolvePath(fs, cwd, folder || ".");

  let names: string[] = [];
  if (node?.kind === "home") {
    names = [...TERMINAL_DIRS.map((dir) => `${dir}/`), ...(command === "cd" ? [] : [README_FILE])];
  } else if (node?.kind === "dir" && command !== "cd") {
    names = fs[node.dir].map((entry) => entry.name);
  }
  return complete(partial, head + folder, names, command === "cd" ? "" : " ");
}

function complete(partial: string, before: string, names: readonly string[], after: string) {
  const fits = names.filter((name) => name.startsWith(partial));
  if (fits.length === 0) {
    return { value: before + partial, options: [] };
  }
  if (fits.length === 1) {
    const [only] = fits as [string];
    return { value: before + only + (only.endsWith("/") ? "" : after), options: [] };
  }
  const shared = commonPrefix(fits);
  return { value: before + shared, options: shared === partial ? fits : [] };
}

function commonPrefix(values: string[]): string {
  let prefix = values[0] ?? "";
  for (const value of values) {
    while (!value.startsWith(prefix)) {
      prefix = prefix.slice(0, -1);
    }
  }
  return prefix;
}
