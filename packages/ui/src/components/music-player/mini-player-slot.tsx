"use client";

import { useAudioPlayer } from "./audio-player-context";
import { MiniPlayer } from "./mini-player";

export function MiniPlayerSlot() {
  const player = useAudioPlayer();

  if (!player?.track) {
    return null;
  }

  return (
    <>
      {" • "}
      <MiniPlayer
        title={player.track.title}
        artist={player.track.artist}
        artwork={player.track.artwork}
        href={player.track.href}
        isPlaying={player.isPlaying}
        currentTime={player.currentTime}
        duration={player.duration}
        hasNext={player.hasNext}
        hasPrevious={player.hasPrevious}
        onToggle={player.toggle}
        onNext={player.next}
        onPrevious={player.previous}
        onStop={player.stop}
      />
    </>
  );
}
