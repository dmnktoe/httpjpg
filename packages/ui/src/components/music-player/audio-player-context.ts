"use client";

import { createContext, useContext, useEffect } from "react";

export interface AudioTrack {
  src: string;
  title?: string;
  artist?: string;
  artwork?: string;
  href?: string;
}

export interface AudioPlayerValue {
  track: AudioTrack | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  hasNext: boolean;
  hasPrevious: boolean;
  play: (track: AudioTrack) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  seek: (time: number) => void;
  stop: () => void;
  registerTrack: (track: AudioTrack) => () => void;
}

export const AudioPlayerContext = createContext<AudioPlayerValue | null>(null);

export function useAudioPlayer(): AudioPlayerValue | null {
  return useContext(AudioPlayerContext);
}

export function useAudioQueueEntry(track: AudioTrack | null): void {
  const registerTrack = useAudioPlayer()?.registerTrack;
  const { src, title, artist, artwork, href } = track ?? {};

  useEffect(() => {
    if (!registerTrack || !src) {
      return;
    }
    return registerTrack({ src, title, artist, artwork, href });
  }, [registerTrack, src, title, artist, artwork, href]);
}
