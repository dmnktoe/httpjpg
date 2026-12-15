import { css } from "styled-system/css";

export const btn = css({
  height: "24px",
  padding: "1px 8px",
  color: "pageFg",
  fontFamily: "mono",
  fontSize: "sm",
  bg: "pageBg",
  border: "1px solid",
  borderColor: "pageBorder",
  cursor: "pointer",
  _hover: { color: "pageBg", bg: "pageFg" },
  _disabled: { opacity: 0.5, cursor: "not-allowed", _hover: { color: "pageFg", bg: "pageBg" } },
});
