"use client";

import { useSyncExternalStore } from "react";

export type PlayerState = {
  open: boolean;
  playing: boolean;
  /** Where the floating window should unfold from. */
  anchor: { x: number; y: number } | null;
  /** Number of on-page triggers currently mounted. */
  triggers: number;
};

let state: PlayerState = { open: false, playing: false, anchor: null, triggers: 0 };
const listeners = new Set<() => void>();
const serverState = state;

export function setPlayer(patch: Partial<PlayerState>) {
  state = { ...state, ...patch };
  for (const listener of listeners) listener();
}

export function getPlayer() {
  return state;
}

export function usePlayer(): PlayerState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => serverState,
  );
}
