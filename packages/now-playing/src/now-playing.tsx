"use client";

import { type ExtractedColor, extractVibrantColor } from "@httpjpg/spotify";
import { colors, zIndex } from "@httpjpg/tokens";
import { useEffect, useRef, useState } from "react";
import Draggable from "react-draggable";

import { MarqueeText } from "./marquee-text";
import { type NowPlayingSize, sizeConfig } from "./size-config";

export interface NowPlayingProps {
  title?: string;
  artist?: string;
  artwork?: string;
  isPlaying?: boolean;
  isLoading?: boolean;
  autoExtractColor?: boolean;
  vibrantColor?: string;
  textColor?: string;
  size?: NowPlayingSize;
  /** Shows a minimize control; the caller pours the widget away. */
  onMinimize?: () => void;
}

export function NowPlaying({
  title,
  artist,
  artwork,
  isPlaying = false,
  isLoading = false,
  autoExtractColor = true,
  vibrantColor,
  textColor,
  size = "sm",
  onMinimize,
}: NowPlayingProps) {
  const config = sizeConfig[size];
  const nodeRef = useRef<HTMLDivElement>(null);

  const [extractedColor, setExtractedColor] = useState<ExtractedColor | null>(null);
  const lastArtworkRef = useRef<string>("");
  const [isExtracting, setIsExtracting] = useState(false);

  useEffect(() => {
    if (!autoExtractColor || vibrantColor || !artwork) {
      return;
    }
    if (artwork === lastArtworkRef.current) {
      return;
    }

    lastArtworkRef.current = artwork;
    setIsExtracting(true);

    let cancelled = false;
    let settleTimeout: ReturnType<typeof setTimeout> | undefined;

    extractVibrantColor(artwork).then((color) => {
      if (cancelled) {
        return;
      }
      if (color) {
        setExtractedColor(color);
        settleTimeout = setTimeout(() => setIsExtracting(false), 100);
      } else {
        setIsExtracting(false);
      }
    });

    return () => {
      cancelled = true;
      clearTimeout(settleTimeout);
    };
  }, [artwork, autoExtractColor, vibrantColor]);

  // A caller-supplied colour is an opaque string, so only an extracted one can be re-alphaed.
  const dimmable = vibrantColor ? null : extractedColor;
  const finalVibrantColor = vibrantColor || extractedColor?.withAlpha(0.9);
  const finalTextColor = textColor || extractedColor?.textColor || "white";
  const hasVibrantColor = !!finalVibrantColor && !isExtracting;
  const glowColor = hasVibrantColor ? finalVibrantColor : IDLE_GLOW;
  const midGlow = dimmable?.withAlpha(0.4) || finalVibrantColor;
  const outerGlow = dimmable?.withAlpha(0.2) || finalVibrantColor;
  const hasArtwork = isLoading || Boolean(artwork);

  return (
    <>
      <style>
        {`
          [data-now-playing] {
            --np-idle-glow: ${mix(colors.neutral[400], 0.6)};
            --np-idle-shadow: ${mix(colors.neutral[400], 0.3)};
            --np-skeleton-base: ${mix(colors.neutral[400], 0.8)};
            --np-skeleton-sheen: ${mix(colors.neutral[300], 0.8)};
          }
          [data-theme="dark"] [data-now-playing] {
            --np-idle-glow: ${mix(colors.neutral[700], 0.6)};
            --np-idle-shadow: ${mix(colors.neutral[700], 0.3)};
            --np-skeleton-base: ${mix(colors.neutral[700], 0.8)};
            --np-skeleton-sheen: ${mix(colors.neutral[600], 0.8)};
          }
          [data-now-playing-minimize] {
            opacity: 0;
            transform: scale(0.6);
            transition: opacity 0.15s ease, transform 0.15s ease, filter 0.15s ease;
          }
          [data-now-playing]:hover [data-now-playing-minimize],
          [data-now-playing]:focus-within [data-now-playing-minimize] {
            opacity: 1;
            transform: scale(1);
          }
          [data-now-playing-minimize]:hover {
            filter: brightness(1.15);
          }
          [data-now-playing-minimize]:active {
            transform: scale(0.88);
          }
          [data-now-playing-minimize]:focus-visible {
            outline: 2px solid currentColor;
            outline-offset: 2px;
          }
          @media (hover: none) {
            [data-now-playing-minimize] {
              opacity: 1;
              transform: none;
            }
          }
          @keyframes skeleton-shimmer {
            0% {
              background-position: -200% 0;
            }
            100% {
              background-position: 200% 0;
            }
          }
          .sparkle-1 {
            display: inline-block;
            animation: sparkle-1 0.6s ease-in-out infinite;
          }
          @keyframes sparkle-1 {
            0%, 100% {
              transform: scale(1) rotate(0deg);
            }
            50% {
              transform: scale(1.3) rotate(10deg);
            }
          }
          .sparkle-2 {
            display: inline-block;
            animation: sparkle-2 0.8s ease-in-out infinite;
            animation-delay: 0.1s;
          }
          @keyframes sparkle-2 {
            0%, 100% {
              transform: translateY(0) rotate(0deg);
            }
            50% {
              transform: translateY(-3px) rotate(-15deg);
            }
          }
          .sparkle-3 {
            display: inline-block;
            animation: sparkle-3 0.7s ease-in-out infinite;
            animation-delay: 0.2s;
          }
          @keyframes sparkle-3 {
            0%, 100% {
              transform: scale(1);
              opacity: 1;
            }
            50% {
              transform: scale(1.4);
              opacity: 0.6;
            }
          }
        `}
      </style>
      <Draggable nodeRef={nodeRef} cancel=".no-drag">
        <div
          ref={nodeRef}
          data-draggable="true"
          data-now-playing=""
          style={{
            position: "fixed",
            bottom: 40,
            right: 40,
            width: config.width,
            height: config.height,
            cursor: "grab",
            zIndex: zIndex.widget,
            touchAction: "none",
            userSelect: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: "-3px",
              background: glowColor,
              filter: "blur(8px)",
              borderRadius: "9999px",
              boxShadow: hasVibrantColor
                ? `0 0 25px 0 ${midGlow}, 0 0 50px 0 ${outerGlow}`
                : "0 0 15px 0 var(--np-idle-shadow)",
              zIndex: -1,
              transition: "background 0.6s ease-in-out, box-shadow 0.6s ease-in-out",
            }}
          />

          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              gap: config.gap,
              padding: config.padding,
              borderRadius: "9999px",
              overflow: "hidden",
              isolation: "isolate",
            }}
          >
            {hasArtwork && (
              <div
                style={{
                  width: config.artworkSize,
                  height: config.artworkSize,
                  flexShrink: 0,
                  borderRadius: "9999px",
                  overflow: "hidden",
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.3)",
                  backgroundImage: isLoading
                    ? "linear-gradient(90deg, var(--np-skeleton-base) 0%, var(--np-skeleton-sheen) 50%, var(--np-skeleton-base) 100%)"
                    : undefined,
                  backgroundSize: "200% 100%",
                  animation: isLoading ? "skeleton-shimmer 2s ease-in-out infinite" : undefined,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {isLoading ? (
                  <span style={{ fontSize: "1.5rem", opacity: 0.5 }}>♪</span>
                ) : (
                  <img
                    src={artwork}
                    alt={`${title} artwork`}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                    draggable={false}
                  />
                )}
              </div>
            )}

            <div
              style={{
                flex: 1,
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                gap: isLoading ? 6 : 2,
                color: finalTextColor,
                transition: "color 0.6s ease-in-out",
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              }}
            >
              {isLoading ? (
                <>
                  <div
                    style={{
                      height: config.fontSize.title,
                      width: "80%",
                      borderRadius: "4px",
                      background:
                        "linear-gradient(90deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.5) 50%, rgba(255, 255, 255, 0.3) 100%)",
                      backgroundSize: "200% 100%",
                      animation: "skeleton-shimmer 2s ease-in-out infinite",
                    }}
                  />
                  <div
                    style={{
                      height: config.fontSize.artist,
                      width: "60%",
                      borderRadius: "4px",
                      background:
                        "linear-gradient(90deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.4) 50%, rgba(255, 255, 255, 0.2) 100%)",
                      backgroundSize: "200% 100%",
                      animation: "skeleton-shimmer 2s ease-in-out infinite",
                    }}
                  />
                </>
              ) : (
                <>
                  <div style={{ fontSize: config.fontSize.title, fontWeight: 600 }}>
                    <MarqueeText>{title || ""}</MarqueeText>
                  </div>
                  <div style={{ fontSize: config.fontSize.artist, opacity: 0.9 }}>
                    <MarqueeText speed={25}>{artist || ""}</MarqueeText>
                  </div>
                </>
              )}
            </div>

            {isPlaying && (
              <div
                style={{
                  flexShrink: 0,
                  marginRight: 4,
                  fontSize: config.fontSize.title,
                  lineHeight: 1,
                  color: finalTextColor,
                  display: "flex",
                  alignItems: "center",
                  gap: "1px",
                }}
              >
                <span className="sparkle-1">⋆</span>
                <span className="sparkle-2">˚</span>
                <span className="sparkle-3">✮</span>
              </div>
            )}
          </div>

          {onMinimize && (
            <button
              type="button"
              className="no-drag"
              data-now-playing-minimize=""
              aria-label="Minimize now playing"
              title="Minimize"
              onClick={(event) => {
                event.stopPropagation();
                onMinimize();
              }}
              style={{
                position: "absolute",
                top: -7,
                right: 16,
                display: "grid",
                placeItems: "center",
                width: 18,
                height: 18,
                padding: 0,
                color: finalTextColor,
                background: glowColor,
                border: "1px solid rgba(255, 255, 255, 0.5)",
                borderRadius: "9999px",
                boxShadow: "0 1px 4px rgba(0, 0, 0, 0.35)",
                backdropFilter: "blur(6px)",
                cursor: "pointer",
              }}
            >
              <svg aria-hidden="true" viewBox="0 0 10 10" style={{ width: 10, height: 10 }}>
                <path d="M2.5 5h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>
      </Draggable>
    </>
  );
}

/** A palette hex at `alpha`, so the CSS keeps the token instead of a hand-converted rgba. */
function mix(hex: string, alpha: number): string {
  return `color-mix(in srgb, ${hex} ${alpha * 100}%, transparent)`;
}

/** Idle glow before extraction; resolves through `--np-idle-glow`, so it follows the page theme. */
export const IDLE_GLOW = "var(--np-idle-glow)";
