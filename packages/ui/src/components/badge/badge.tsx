import NextLink from "next/link";
import type { ImgHTMLAttributes } from "react";
import { forwardRef } from "react";
import { css, cx } from "styled-system/css";
import type { SystemStyleObject } from "styled-system/types";

import { isExternalLink, isSafeHref } from "../../lib/is-external-link";

export interface BadgeProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "css" | "height"> {
  src: string;
  alt: string;
  href?: string;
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

  const linkClass = css({ display: "inline-flex", lineHeight: "0", verticalAlign: "middle" });
  if (!isExternalLink(href)) {
    return (
      <NextLink href={href} className={linkClass}>
        {image}
      </NextLink>
    );
  }
  return (
    <a href={href} className={linkClass} target="_blank" rel="noopener noreferrer">
      {image}
    </a>
  );
});

Badge.displayName = "Badge";
