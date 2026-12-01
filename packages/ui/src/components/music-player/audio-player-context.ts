"use client";

import { createContext, useContext, useEffect } from "react";

/** `src` is the identity: one queue entry per url. */
export interface AudioTrack {
  src: string;
  title?: string;
  artist?: string;
  artwork?: string;
  /** Page the track was registered from. Stamped by the provider. */
  href?: string;
}

export interface AudioPlayerValue {
  track: AudioTrack | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  hasNext: boolean;
  hasPrevious: boolean;
  /** Starts `track` and snapshots the page queue around it. */
  play: (track: AudioTrack) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  seek: (time: number) => void;
  /** Unloads the track and empties the queue. */
  stop: () => void;
  registerTrack: (track: AudioTrack) => () => void;
}

export const AudioPlayerContext = createContext<AudioPlayerValue | null>(null);

/** Null outside an `AudioPlayerProvider`, so players work alone in Storybook and tests. */
export function useAudioPlayer(): AudioPlayerValue | null {
  return useContext(AudioPlayerContext);
}

/** Keeps `track` in the page queue for as long as the caller is mounted. */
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
