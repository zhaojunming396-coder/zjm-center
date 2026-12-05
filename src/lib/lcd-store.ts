"use client";

import { useSyncExternalStore } from "react";

/**
 * Tiny shared store for the header LCD readout.
 * Sections announce themselves via `data-lcd` attributes; interactive
 * modules (signal player, cipher) push temporary overrides here.
 */
export type LcdState = {
  /** Readout derived from the section currently in view. */
  section: string;
  /** Optional override from an interactive module (e.g. player, cipher). */
  override: string | null;
  /** True once the hidden cipher has been decoded this session. */
  decoded: boolean;
};

let state: LcdState = {
  section: "00 / STANDBY",
  override: null,
  decoded: false,
};

const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function setLcd(patch: Partial<LcdState>) {
  state = { ...state, ...patch };
  emit();
}

let decodeHandler: (() => void) | null = null;

/** The cipher module registers how to decode itself. */
export function registerDecoder(handler: (() => void) | null) {
  decodeHandler = handler;
}

/** Called from user events (e.g. LCD triple-click). */
export function requestDecode() {
  if (!state.decoded) decodeHandler?.();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const serverState = state;

export function useLcd(): LcdState {
  return useSyncExternalStore(subscribe, () => state, () => serverState);
}
