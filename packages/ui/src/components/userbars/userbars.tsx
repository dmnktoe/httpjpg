import NextLink from "next/link";
import { css } from "styled-system/css";
import type { SystemStyleObject } from "styled-system/types";

import { isExternalLink, isSafeHref } from "../../lib/is-external-link";
import { Box } from "../box/box";

export const USERBAR_WIDTH = 350;
export const USERBAR_HEIGHT = 19;

export interface UserbarItem {
  src: string;
  alt: string;
  href?: string;
}

export interface UserbarsProps {
  items: UserbarItem[];
  css?: SystemStyleObject;
}

export function Userbars({ items, css: cssProp }: UserbarsProps) {
  if (!items.length) {
    return null;
  }

  return (
    <Box
      as="ul"
      css={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "1px",
        m: 0,
        p: 0,
        listStyle: "none",
        w: "full",
        ...cssProp,
      }}
    >
      {items.map((item, index) => (
        <Box as="li" key={`${item.src}-${index}`}>
          <UserbarImage {...item} />
        </Box>
      ))}
    </Box>
  );
}

function UserbarImage({ src, alt, href }: UserbarItem) {
  const image = (
    <Box
      as="img"
      src={src}
      alt={alt}
      width={USERBAR_WIDTH}
      height={USERBAR_HEIGHT}
      loading="lazy"
      css={{
        display: "block",
        objectFit: "contain",
      }}
      style={{
        width: `${USERBAR_WIDTH}px`,
        height: `${USERBAR_HEIGHT}px`,
        maxWidth: "100%",
        imageRendering: "pixelated",
      }}
    />
  );

  if (!href || !isSafeHref(href)) {
    return image;
  }

  const linkClass = css({ display: "block", lineHeight: 0 });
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
}
