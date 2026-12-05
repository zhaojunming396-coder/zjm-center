"use client";

import type { MouseEvent } from "react";
import { setPlayer, usePlayer } from "@/lib/player-store";
import styles from "./site-chrome.module.css";

/**
 * Navigation button that toggles the floating Signal music player
 * from any page without scrolling away from the current view.
 */
export function SignalNavButton() {
  const { open, playing } = usePlayer();

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(16, Math.min(rect.right - 780, window.innerWidth - 796));
    setPlayer({
      open: !open,
      anchor: { x, y: rect.bottom + 14 },
    });
  };

  return (
    <button
      type="button"
      className={styles.navButton}
      onClick={toggle}
      aria-expanded={open}
      aria-controls="signal-player-popup"
      data-open={open || undefined}
      data-playing={playing || undefined}
    >
      Signal
      {playing ? <span className={styles.signalDot} aria-hidden="true" /> : null}
    </button>
  );
}
