import { css } from "styled-system/css";

export interface PsnCardMiniatureProps {
  src?: string;
}

export function PsnCardMiniature({ src }: PsnCardMiniatureProps) {
  return (
    <span data-psn-card-miniature="" className={FRAME_CLASS}>
      {src && <img src={src} alt="" draggable={false} data-dock-target="" className={CARD_CLASS} />}
    </span>
  );
}

const FRAME_CLASS = css({
  display: "flex",
  justifyContent: "center",
  alignItems: "flex-end",
  w: "full",
  h: "full",
});

const CARD_CLASS = css({
  display: "block",
  w: "full",
  h: "auto",
  borderRadius: "0.125rem",
  boxShadow: "0 0.125rem 0.375rem rgba(0, 0, 0, 0.45)",
});
