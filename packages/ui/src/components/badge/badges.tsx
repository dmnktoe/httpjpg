"use client";

import type { SystemStyleObject } from "styled-system/types";

import { Badge } from "./badge";
import { BadgeGroup } from "./badge-group";

export interface BadgeItem {
  src: string;
  alt: string;
  href?: string;
  title?: string;
}

export interface BadgesProps {
  items: BadgeItem[];
  gap?: string | number;
  align?: "start" | "center" | "end";
  justify?: "start" | "center" | "end";
  wrap?: boolean;
  inline?: boolean;
  height?: string;
  className?: string;
  css?: SystemStyleObject;
}

export function Badges({
  items,
  gap,
  align,
  justify,
  wrap,
  inline,
  height,
  className,
  css: cssProp,
}: BadgesProps) {
  if (!items.length) {
    return null;
  }
  return (
    <BadgeGroup
      gap={gap}
      align={align}
      justify={justify}
      wrap={wrap}
      inline={inline}
      className={className}
      css={cssProp}
    >
      {items.map((item, index) => (
        <Badge
          key={`${item.src}-${index}`}
          src={item.src}
          alt={item.alt}
          href={item.href}
          title={item.title}
          height={height}
        />
      ))}
    </BadgeGroup>
  );
}
