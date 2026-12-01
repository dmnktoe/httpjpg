"use client";

import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import { forwardRef } from "react";
import { css, cx } from "styled-system/css";
import type { SystemStyleObject } from "styled-system/types";

import { spacingVar } from "../../lib/spacing-var";

export interface BadgeGroupProps extends Omit<HTMLAttributes<HTMLElement>, "css"> {
  children: ReactNode;
  /** @default "2" */
  gap?: string | number;
  /** @default "center" */
  align?: "start" | "center" | "end";
  /** @default "start" */
  justify?: "start" | "center" | "end";
  /** @default true */
  wrap?: boolean;
  /** Renders a `<span>`, valid inside a `<p>`. @default false */
  inline?: boolean;
  css?: SystemStyleObject;
}

export const BadgeGroup = forwardRef<HTMLElement, BadgeGroupProps>(function BadgeGroup(
  {
    children,
    gap = "2",
    align = "center",
    justify = "start",
    wrap = true,
    inline = false,
    className,
    css: cssProp,
    style,
    ...props
  },
  ref,
) {
  const gapStyle = { "--badge-group-gap": spacingVar(gap) ?? "0", ...style } as CSSProperties;
  const styles = cx(
    css({
      display: inline ? "inline-flex" : "flex",
      flexWrap: wrap ? "wrap" : "nowrap",
      alignItems: align,
      justifyContent: justify,
      gap: "var(--badge-group-gap)",
      verticalAlign: "middle",
      ...cssProp,
    }),
    className,
  );

  if (inline) {
    return (
      <span ref={ref as Ref<HTMLSpanElement>} className={styles} style={gapStyle} {...props}>
        {children}
      </span>
    );
  }
  return (
    <div ref={ref as Ref<HTMLDivElement>} className={styles} style={gapStyle} {...props}>
      {children}
    </div>
  );
});

BadgeGroup.displayName = "BadgeGroup";
