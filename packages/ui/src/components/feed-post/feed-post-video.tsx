"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { css } from "styled-system/css";

interface FeedPostVideoProps {
  src: string;
  label?: string;
  className: string;
  controls?: boolean;
}

export function FeedPostVideo({ src, label, className, controls = false }: FeedPostVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    if (reduced) {
      video.pause?.();
      return;
    }
    video.muted = true;
    video.play?.()?.catch(noop);
  }, [reduced]);

  useEffect(() => {
    if (!controls || !isPlaying) {
      return;
    }
    let frame = 0;
    const tick = () => {
      const video = videoRef.current;
      const bar = progressRef.current;
      if (video && bar && video.duration) {
        bar.style.transform = `scaleX(${video.currentTime / video.duration})`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [controls, isPlaying]);

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    if (video.paused) {
      video.play?.()?.catch(noop);
    } else {
      video.pause?.();
    }
  };

  const handleToggleSound = () => {
    setIsMuted((muted) => !muted);
  };

  return (
    <>
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption */}
      <video
        ref={videoRef}
        src={src}
        aria-label={label || undefined}
        autoPlay
        muted={isMuted}
        loop
        playsInline
        preload="metadata"
        className={className}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      {controls && (
        <>
          <button
            type="button"
            aria-label={isPlaying ? "Pause the video" : "Play the video"}
            data-cursor={isPlaying ? "pause" : "play"}
            data-feed-video-toggle=""
            className={COVER_CLASS}
            onClick={handleTogglePlay}
          />
          {!isPlaying && (
            <span aria-hidden="true" data-feed-video-paused="" className={PAUSED_CLASS}>
              [ ▶ ]
            </span>
          )}
          <button
            type="button"
            aria-label="Sound"
            aria-pressed={!isMuted}
            data-feed-video-sound=""
            className={SOUND_CLASS}
            onClick={handleToggleSound}
          >
            {isMuted ? "[ ♪ off ]" : "[ ♪ on ]"}
          </button>
          <span aria-hidden="true" className={TRACK_CLASS}>
            <span ref={progressRef} data-feed-video-progress="" className={PROGRESS_CLASS} />
          </span>
        </>
      )}
    </>
  );
}

function noop() {}

const CHIP_CSS = {
  px: "2",
  py: "1",
  color: "white",
  fontFamily: "mono",
  fontSize: "sm",
  lineHeight: 1,
  bg: "rgba(0, 0, 0, 0.55)",
  userSelect: "none",
} as const;

const COVER_CLASS = css({
  position: "absolute",
  inset: "0",
  cursor: "pointer",
  all: "unset",
  _focusVisible: { outline: "2px solid", outlineColor: "primary.500", outlineOffset: "-2px" },
});

const PAUSED_CLASS = css({
  ...CHIP_CSS,
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  pointerEvents: "none",
});

const SOUND_CLASS = css({
  all: "unset",
  ...CHIP_CSS,
  position: "absolute",
  left: "2",
  bottom: "3",
  opacity: 0.75,
  transition: "opacity 0.2s",
  cursor: "pointer",
  _hover: { opacity: 1 },
  _focusVisible: {
    opacity: 1,
    outline: "2px solid",
    outlineColor: "primary.500",
    outlineOffset: "2px",
  },
});

const TRACK_CLASS = css({
  position: "absolute",
  right: "0",
  bottom: "0",
  left: "0",
  h: "2px",
  mixBlendMode: "difference",
  pointerEvents: "none",
});

const PROGRESS_CLASS = css({
  display: "block",
  h: "full",
  bg: "white",
  transform: "scaleX(0)",
  transformOrigin: "0 50%",
});
