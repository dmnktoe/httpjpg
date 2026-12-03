"use client";

import { Box } from "../box/box";

export interface FooterCookieButtonProps {
  onClick?: () => void;
}

/** The footer's one client island: it opens the cookie banner's settings view. */
export function FooterCookieButton({ onClick }: FooterCookieButtonProps) {
  function handleClick() {
    if (onClick) {
      onClick();
    } else {
      window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
    }
  }

  return (
    <Box
      as="button"
      onClick={handleClick}
      css={{
        p: 0,
        color: "inherit",
        fontSize: "inherit",
        textDecoration: "underline",
        textDecorationThickness: "1px",
        bg: "transparent",
        border: "none",
        transition: "text-decoration-style 150ms ease-in-out",
        cursor: "pointer",
        textUnderlineOffset: "2px",
        _hover: { textDecorationStyle: "wavy" },
      }}
    >
      Cookie Settings
    </Box>
  );
}

/** Dispatched on `window` to ask the cookie banner to open its settings view. */
export const OPEN_COOKIE_SETTINGS_EVENT = "openCookieSettings";
