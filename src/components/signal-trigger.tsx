"use client";

import type { MouseEvent } from "react";
import { setPlayer, usePlayer } from "@/lib/player-store";
import styles from "./signal-trigger.module.css";

/**
 * Tactile music icon trigger in the hero's top-left breathing space.
 * Opens/closes the floating draggable Signal player right below it.
 */
export function SignalTrigger() {
  const { open, playing } = usePlayer();

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setPlayer({
      open: !open,
      anchor: { x: rect.left, y: rect.bottom + 12 },
    });
  };

  return (
    <button
      type="button"
      className={styles.trigger}
      onClick={toggle}
      aria-expanded={open}
      aria-controls="signal-player-popup"
      aria-label={open ? "Close music player" : "Open music player"}
      data-open={open || undefined}
      data-playing={playing || undefined}
    >
      <span className={styles.disc} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" className={styles.icon}>
          <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="12" cy="12" r="5.5" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.45" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
      </span>
      <span className={styles.label}>
        {playing ? "SIGNAL · ON" : "SIGNAL"}
      </span>
      {playing ? (
        <span className={styles.eq} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      ) : (
        <span className={styles.glyph} aria-hidden="true">♪</span>
      )}
    </button>
  );
}
