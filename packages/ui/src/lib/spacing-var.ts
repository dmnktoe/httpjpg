import { type Token, token } from "styled-system/tokens";

/** Spacing keys go through the token map, which survives hashing; other bare numbers become px. */
export function spacingVar(value: string | number | null | undefined): string | undefined {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }
  const key = String(value);
  const path = `spacing.${key}` as Token;
  // Negative tokens point their `variable` at the positive one; the value carries the `calc()`.
  const resolved = key.startsWith("-") ? token(path) : token.var(path);
  if (resolved) {
    return resolved;
  }
  return typeof value === "number" ? `${value}px` : key;
}

export type ResponsiveSpacing =
  | string
  | number
  | { base?: string | number; md?: string | number; lg?: string | number };

/** Each breakpoint falls back to the one below, so the class never meets an unset variable. */
export function responsiveSpacingVars(
  name: string,
  value: ResponsiveSpacing,
): Record<string, string> {
  // `null` guards untyped callers (Storybook args, CMS fields), which would otherwise throw here.
  const steps = value !== null && typeof value === "object" ? value : { base: value };
  const base = spacingVar(steps.base) ?? "0";
  const md = spacingVar(steps.md) ?? base;
  const lg = spacingVar(steps.lg) ?? md;
  return { [`--${name}`]: base, [`--${name}-md`]: md, [`--${name}-lg`]: lg };
}
