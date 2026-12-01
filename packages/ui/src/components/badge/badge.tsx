"use client";

import type { ImgHTMLAttributes } from "react";
import { forwardRef } from "react";
import { css, cx } from "styled-system/css";
import type { SystemStyleObject } from "styled-system/types";

import { isExternalLink, isSafeHref } from "../../lib/is-external-link";

export interface BadgeProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "css" | "height"> {
  src: string;
  alt: string;
  /** External URLs open in a new tab. */
  href?: string;
  /** Width follows the aspect ratio. @default "1.5em" */
  height?: string;
  css?: SystemStyleObject;
}

export const Badge = forwardRef<HTMLImageElement, BadgeProps>(function Badge(
  { src, alt, href, height = "1.5em", loading = "lazy", className, css: cssProp, style, ...props },
  ref,
) {
  const image = (
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading={loading}
      className={cx(
        css({
          display: "inline-block",
          width: "auto",
          maxWidth: "100%",
          verticalAlign: "middle",
          ...cssProp,
        }),
        className,
      )}
      style={{ height, ...style }}
      {...props}
    />
  );

  if (!href || !isSafeHref(href)) {
    return image;
  }

  const external = isExternalLink(href);
  return (
    <a
      href={href}
      className={css({ display: "inline-flex", lineHeight: "0", verticalAlign: "middle" })}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {image}
    </a>
  );
});

Badge.displayName = "Badge";
