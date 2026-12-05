"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { formatTime, playlist, type Track } from "@/data/playlist";
import { AudioEngine } from "@/lib/audio-engine";
import { setLcd } from "@/lib/lcd-store";
import { setPlayer, usePlayer } from "@/lib/player-store";
import styles from "./signal-popup.module.css";

type LoopMode = "all" | "one";
type Point = { x: number; y: number };
type DraggingDisc = {
  index: number;
  overPlatter: boolean;
};

const DEFAULT_WIDTH = 780;
const DEFAULT_HEIGHT = 472;
const PLATTER_HIT_PADDING = 28;
const DRAG_THRESHOLD = 6;

function viewportEdge(): number {
  if (typeof window === "undefined") return 16;
  return window.innerWidth <= 740 ? 12 : 16;
}

function clampPosition(pos: Point, width: number, height: number): Point {
  if (typeof window === "undefined") return pos;
  const edge = viewportEdge();
  const maxX = Math.max(edge, window.innerWidth - width - edge);
  const maxY = Math.max(edge, window.innerHeight - height - edge);
  return {
    x: Math.min(Math.max(edge, pos.x), maxX),
    y: Math.min(Math.max(edge, pos.y), maxY),
  };
}

function initialPosition(anchor: Point | null): Point {
  if (typeof window === "undefined") return { x: 24, y: 88 };
  const edge = viewportEdge();
  const panelWidth = Math.min(DEFAULT_WIDTH, window.innerWidth - edge * 2);
  const panelHeight = Math.min(DEFAULT_HEIGHT, window.innerHeight - edge * 2);
  const preferred = anchor ?? { x: 64, y: 154 };
  const minInitialY = window.innerWidth > 740 ? 76 : edge;
  const clamped = clampPosition(preferred, panelWidth, panelHeight);
  return {
    x: clamped.x,
    y: Math.max(minInitialY, clamped.y),
  };
}

/**
 * Isolated progress & timestamp component so 250ms ticks never re-render
 * the turntable, shelves, or floating window container.
 */
function SignalProgress({
  playing,
  fallbackLength,
  seekable,
  getSnapshot,
  onSeek,
}: {
  playing: boolean;
  fallbackLength: number;
  seekable: boolean;
  getSnapshot: () => { elapsed: number; duration: number };
  onSeek: (ratio: number) => void;
}) {
  const [snap, setSnap] = useState<{ elapsed: number; duration: number }>(() => ({
    elapsed: 0,
    duration: fallbackLength,
  }));

  useEffect(() => {
    const sync = () => setSnap(getSnapshot());
    const immediate = window.setTimeout(sync, 0);
    if (!playing) return () => window.clearTimeout(immediate);
    const id = window.setInterval(sync, 250);
    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(id);
    };
  }, [getSnapshot, playing]);

  const handleProgressClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (!seekable) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    onSeek(ratio);
    setSnap(getSnapshot());
  };

  const progress = snap.duration > 0 ? Math.min(1, Math.max(0, snap.elapsed / snap.duration)) : 0;

  return (
    <>
      <div className={styles.timeRow}>
        <span>{formatTime(snap.elapsed)}</span>
        <span>{formatTime(snap.duration)}</span>
      </div>
      <button
        type="button"
        className={styles.progressTrack}
        onClick={handleProgressClick}
        disabled={!seekable}
        aria-label="Track progress"
      >
        <span className={styles.progressFill} style={{ transform: `scaleX(${progress})` }} />
      </button>
    </>
  );
}

function SignalWindow({
  anchor,
  track,
  trackIndex,
  playSeq,
  playing,
  loopMode,
  volume,
  seekable,
  getSnapshot,
  onTogglePlay,
  onSelectTrack,
  onStepTrack,
  onToggleLoop,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onClose,
}: {
  anchor: Point | null;
  track: Track;
  trackIndex: number;
  playSeq: number;
  playing: boolean;
  loopMode: LoopMode;
  volume: number;
  seekable: boolean;
  getSnapshot: () => { elapsed: number; duration: number };
  onTogglePlay: () => void;
  onSelectTrack: (index: number) => void;
  onStepTrack: (delta: number) => void;
  onToggleLoop: () => void;
  onSeek: (ratio: number) => void;
  onVolumeChange: (nextVolume: number) => void;
  onToggleMute: () => void;
  onClose: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLElement | null>(null);
  const turntableRef = useRef<HTMLDivElement | null>(null);
  const floatingDiscRef = useRef<HTMLDivElement | null>(null);
  const discPosRef = useRef<Point>({ x: 0, y: 0 });
  const windowDragRef = useRef<{ pointerId: number; offsetX: number; offsetY: number } | null>(null);
  const discDragRef = useRef<{
    index: number;
    pointerId: number;
    startX: number;
    startY: number;
    active: boolean;
    overPlatter: boolean;
  } | null>(null);

  const [pos, setPos] = useState<Point>(() => initialPosition(anchor));
  const [draggingWindow, setDraggingWindow] = useState(false);
  const [draggingDisc, setDraggingDisc] = useState<DraggingDisc | null>(null);

  useEffect(() => {
    const onResize = () => {
      const edge = viewportEdge();
      const rect = panelRef.current?.getBoundingClientRect();
      const width = rect?.width ?? Math.min(DEFAULT_WIDTH, window.innerWidth - edge * 2);
      const height = rect?.height ?? Math.min(DEFAULT_HEIGHT, window.innerHeight - edge * 2);
      setPos((prev) => clampPosition(prev, width, height));
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  useLayoutEffect(() => {
    if (!draggingDisc || !floatingDiscRef.current) return;
    const { x, y } = discPosRef.current;
    floatingDiscRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
  }, [draggingDisc]);

  const handleWindowPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if ((event.target as HTMLElement).closest("button")) return;
    const rect = panelRef.current?.getBoundingClientRect();
    const baseX = rect?.left ?? pos.x;
    const baseY = rect?.top ?? pos.y;
    windowDragRef.current = {
      pointerId: event.pointerId,
      offsetX: event.clientX - baseX,
      offsetY: event.clientY - baseY,
    };
    setDraggingWindow(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleWindowPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = windowDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const edge = viewportEdge();
    const rect = panelRef.current?.getBoundingClientRect();
    const width = rect?.width ?? Math.min(DEFAULT_WIDTH, window.innerWidth - edge * 2);
    const height = rect?.height ?? Math.min(DEFAULT_HEIGHT, window.innerHeight - edge * 2);
    setPos(
      clampPosition(
        {
          x: event.clientX - drag.offsetX,
          y: event.clientY - drag.offsetY,
        },
        width,
        height,
      ),
    );
  };

  const handleWindowPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (windowDragRef.current?.pointerId !== event.pointerId) return;
    windowDragRef.current = null;
    setDraggingWindow(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const isPointOverPlatter = (clientX: number, clientY: number): boolean => {
    const rect = turntableRef.current?.getBoundingClientRect();
    if (!rect) return false;
    return (
      clientX >= rect.left - PLATTER_HIT_PADDING &&
      clientX <= rect.right + PLATTER_HIT_PADDING &&
      clientY >= rect.top - PLATTER_HIT_PADDING &&
      clientY <= rect.bottom + PLATTER_HIT_PADDING
    );
  };

  const handleSleevePointerDown = (index: number, event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    discDragRef.current = {
      index,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      active: false,
      overPlatter: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleSleevePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = discDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const distance = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
    if (!drag.active && distance <= DRAG_THRESHOLD) return;

    discPosRef.current = { x: event.clientX, y: event.clientY };
    if (floatingDiscRef.current) {
      floatingDiscRef.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
    }

    const overPlatter = isPointOverPlatter(event.clientX, event.clientY);
    if (!drag.active || drag.overPlatter !== overPlatter) {
      drag.active = true;
      drag.overPlatter = overPlatter;
      setDraggingDisc({ index: drag.index, overPlatter });
    }
  };

  const handleSleevePointerEnd = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = discDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      setDraggingDisc(null);
      return;
    }
    discDragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (event.type === "pointerup") {
      if (!drag.active) {
        onSelectTrack(drag.index);
      } else if (isPointOverPlatter(event.clientX, event.clientY)) {
        onSelectTrack(drag.index);
      }
    }
    setDraggingDisc(null);
  };

  const handleSleeveClick = (index: number, event: MouseEvent<HTMLButtonElement>) => {
    // Pointer interactions are handled cleanly in pointerup; detail === 0 handles keyboard activation.
    if (event.detail === 0) onSelectTrack(index);
  };

  const handleVolumeInput = (event: ChangeEvent<HTMLInputElement>) => {
    onVolumeChange(Number(event.target.value));
  };

  const shelfRows = [
    playlist.slice(0, 3).map((item, offset) => ({ item, index: offset })),
    playlist.slice(3, 6).map((item, offset) => ({ item, index: offset + 3 })),
  ];
  const draggedTrack = draggingDisc !== null ? playlist[draggingDisc.index] : null;

  return (
    <>
      <motion.section
        ref={panelRef}
        id="signal-player-popup"
        role="region"
        aria-label="Signal music player"
        className={styles.panel}
        data-playing={playing || undefined}
        data-dragging={draggingWindow || undefined}
        style={{ left: pos.x, top: pos.y }}
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -10 }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -8 }}
        transition={reduceMotion ? { duration: 0.12 } : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          className={styles.titlebar}
          onPointerDown={handleWindowPointerDown}
          onPointerMove={handleWindowPointerMove}
          onPointerUp={handleWindowPointerUp}
          onPointerCancel={handleWindowPointerUp}
        >
          <div className={styles.titleLeft}>
            <span className={styles.statusDot} aria-hidden="true" />
            <span className={styles.titleCode}>N° III · SIGNAL · THE RECORD SHELF</span>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close music player"
          >
            <span>CLOSE</span>
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <div className={styles.body}>
          {/* Left column: two physical shelves */}
          <div className={styles.shelfPanel}>
            <div className={styles.shelves}>
              {shelfRows.map((row, rowIndex) => (
                <div key={rowIndex} className={styles.shelfRow}>
                  <div className={styles.shelfSleeves} role="list" aria-label={`Record shelf row ${rowIndex + 1}`}>
                    {row.map(({ item, index }) => {
                      const active = index === trackIndex;
                      const isDragged = draggingDisc?.index === index;
                      return (
                        <button
                          key={item.no}
                          type="button"
                          role="listitem"
                          className={styles.sleeveBtn}
                          data-source-dragged={isDragged || undefined}
                          aria-current={active ? "true" : undefined}
                          aria-label={`Play or drag ${item.no} ${item.title}`}
                          onPointerDown={(event) => handleSleevePointerDown(index, event)}
                          onPointerMove={handleSleevePointerMove}
                          onPointerUp={handleSleevePointerEnd}
                          onPointerCancel={handleSleevePointerEnd}
                          onLostPointerCapture={handleSleevePointerEnd}
                          onClick={(event) => handleSleeveClick(index, event)}
                        >
                          <span className={styles.peekVinyl} aria-hidden="true">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={item.cover} alt="" loading="eager" decoding="async" draggable={false} />
                          </span>
                          <span className={styles.sleeveCover}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={item.cover} alt={item.title} loading="eager" decoding="async" draggable={false} />
                            <span className={styles.sleeveNo}>{item.no}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className={styles.shelfLedge} aria-hidden="true" />
                </div>
              ))}
            </div>
            <p className={styles.shelfHint} data-drop-ready={draggingDisc?.overPlatter || undefined}>
              {draggingDisc?.overPlatter
                ? "RELEASE ON TURNTABLE TO PLAY"
                : "ON THE SHELF · DRAG RECORD TO TURNTABLE OR CLICK TO PLAY"}
            </p>
          </div>

          {/* Right column: freestanding full-cover picture-disc turntable + minimal transport */}
          <div className={styles.deckPanel}>
            <div className={styles.deckHeader}>
              <h2 className={styles.trackTitle}>{track.title}</h2>
              <p className={styles.trackMeta}>
                {track.artist} · {track.no} / {String(playlist.length).padStart(2, "0")}
              </p>
            </div>

            <div
              ref={turntableRef}
              className={styles.turntableStage}
              data-drag-target={Boolean(draggingDisc) || undefined}
              data-drag-over={draggingDisc?.overPlatter || undefined}
            >
              <span className={styles.dropRing} aria-hidden="true" />
              <div className={styles.platterBase}>
                <div className={styles.vinyl} aria-hidden="true">
                  {playlist.map((item, i) => (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      key={item.no}
                      src={item.cover}
                      alt=""
                      className={styles.discArt}
                      data-active={i === trackIndex || undefined}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                    />
                  ))}
                </div>
                <div className={styles.vinylOverlay} aria-hidden="true">
                  <span className={styles.spindleRing} />
                  <span className={styles.spindle} />
                </div>
              </div>
              <div className={styles.arm} aria-hidden="true">
                <span className={styles.pivot} />
                <span className={styles.rod} />
                <span className={styles.head} />
              </div>
            </div>

            <div className={styles.controls}>
              <SignalProgress
                key={`${track.no}-${playSeq}`}
                playing={playing}
                fallbackLength={track.length}
                seekable={seekable}
                getSnapshot={getSnapshot}
                onSeek={onSeek}
              />

              <div className={styles.transportRow}>
                <button
                  type="button"
                  className={styles.loopBtn}
                  onClick={onToggleLoop}
                  aria-label={`Loop mode: ${loopMode === "all" ? "Loop all" : "Loop one"}`}
                >
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M12.5 5.5H4a2 2 0 0 0-2 2v1M3.5 10.5H12a2 2 0 0 0 2-2v-1"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M10.8 3.6 12.8 5.5l-2 1.9M5.2 8.6l-2 1.9 2 1.9"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{loopMode === "all" ? "LOOP ALL" : "LOOP ONE"}</span>
                </button>

                <div className={styles.transportMain}>
                  <button
                    type="button"
                    className={styles.iconBtn}
                    onClick={() => onStepTrack(-1)}
                    aria-label="Previous track"
                  >
                    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                      <rect x="2.5" y="3.5" width="1.6" height="9" rx="0.6" />
                      <path d="M13 3.8 6 8l7 4.2V3.8Z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className={styles.playBtn}
                    onClick={onTogglePlay}
                    aria-pressed={playing}
                    aria-label={playing ? "Pause" : "Play"}
                  >
                    {playing ? (
                      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                        <rect x="4" y="3.2" width="2.8" height="9.6" rx="0.8" />
                        <rect x="9.2" y="3.2" width="2.8" height="9.6" rx="0.8" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                        <path d="M4.5 3.1 13 8l-8.5 4.9V3.1Z" />
                      </svg>
                    )}
                  </button>
                  <button
                    type="button"
                    className={styles.iconBtn}
                    onClick={() => onStepTrack(1)}
                    aria-label="Next track"
                  >
                    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                      <path d="M3 3.8 10 8l-7 4.2V3.8Z" />
                      <rect x="11.9" y="3.5" width="1.6" height="9" rx="0.6" />
                    </svg>
                  </button>
                </div>

                <div className={styles.volumeGroup}>
                  <button
                    type="button"
                    className={styles.iconBtn}
                    onClick={onToggleMute}
                    aria-label={volume === 0 ? "Unmute" : "Mute"}
                  >
                    {volume === 0 ? (
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path
                          d="M2.5 6.2H5l3.6-2.9v9.4L5 9.8H2.5V6.2Z"
                          fill="currentColor"
                        />
                        <path
                          d="m11 6 3 4m0-4-3 4"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                        />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path
                          d="M2.5 6.2H5l3.6-2.9v9.4L5 9.8H2.5V6.2Z"
                          fill="currentColor"
                        />
                        <path
                          d="M10.9 5.5a3.4 3.4 0 0 1 0 5M12.7 3.8a5.8 5.8 0 0 1 0 8.4"
                          stroke="currentColor"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={volume}
                    onChange={handleVolumeInput}
                    aria-label="Volume"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {draggingDisc && draggedTrack ? (
        <div
          ref={floatingDiscRef}
          className={styles.floatingDisc}
          data-over={draggingDisc.overPlatter || undefined}
          aria-hidden="true"
        >
          <div className={styles.floatingDiscInner}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={draggedTrack.cover} alt="" loading="eager" decoding="async" draggable={false} />
            <span className={styles.floatingDiscSheen} />
            <span className={styles.spindleRing} />
            <span className={styles.spindle} />
          </div>
        </div>
      ) : null}
    </>
  );
}

/**
 * Global floating draggable Signal music player mounted in the root layout.
 * Playback and playlist state survive navigation across portfolio pages.
 */
export function SignalPopup() {
  const { open, playing, anchor } = usePlayer();
  const engineRef = useRef<AudioEngine | null>(null);
  const lastNonZeroVolumeRef = useRef(0.7);
  const [trackIndex, setTrackIndex] = useState(0);
  const [playSeq, setPlaySeq] = useState(0);
  const [loopMode, setLoopMode] = useState<LoopMode>("all");
  const [volume, setVolume] = useState(0.7);
  const [seekable, setSeekable] = useState(false);

  const track = playlist[trackIndex];

  // Pre-decode cover bitmaps once so track switches never hitch on image decode.
  useEffect(() => {
    playlist.forEach((item) => {
      const img = new Image();
      img.src = item.cover;
      if (typeof img.decode === "function") {
        void img.decode().catch(() => {});
      }
    });
  }, []);

  const getEngine = useCallback(() => {
    if (!engineRef.current) {
      engineRef.current = new AudioEngine();
      engineRef.current.setVolume(volume);
    }
    return engineRef.current;
  }, [volume]);

  const startTrack = useCallback(
    (index: number) => {
      const next = playlist[index];
      const engine = getEngine();
      engine.load(next);
      setTrackIndex(index);
      setPlaySeq((seq) => seq + 1);
      setSeekable(engine.seekable);
      setPlayer({ playing: true });
      setLcd({ override: `02 / SIGNAL · N°${next.no} ${next.title.toUpperCase()}` });
    },
    [getEngine],
  );

  const togglePlay = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) {
      startTrack(trackIndex);
      return;
    }
    if (playing) {
      engine.pause();
      setPlayer({ playing: false });
      setLcd({ override: null });
    } else if (engine.elapsed() === 0 && !engine.seekable) {
      startTrack(trackIndex);
    } else {
      engine.resume();
      setPlayer({ playing: true });
      setLcd({ override: `02 / SIGNAL · N°${track.no} ${track.title.toUpperCase()}` });
    }
  }, [playing, startTrack, track.no, track.title, trackIndex]);

  const stepTrack = useCallback(
    (delta: number) => {
      const nextIndex = (trackIndex + delta + playlist.length) % playlist.length;
      startTrack(nextIndex);
    },
    [startTrack, trackIndex],
  );

  const getSnapshot = useCallback(() => {
    const engine = engineRef.current;
    const realDuration = engine?.duration() ?? track.length;
    const elapsed = engine?.elapsed() ?? 0;
    return { elapsed, duration: realDuration };
  }, [track.length]);

  const handleSeek = useCallback(
    (ratio: number) => {
      const engine = engineRef.current;
      if (!engine || !engine.seekable) return;
      const realDuration = engine.duration() ?? track.length;
      engine.seek(ratio * realDuration);
    },
    [track.length],
  );

  const handleVolumeChange = useCallback((nextVolume: number) => {
    if (nextVolume > 0) lastNonZeroVolumeRef.current = nextVolume;
    setVolume(nextVolume);
    engineRef.current?.setVolume(nextVolume);
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextVolume = volume === 0 ? lastNonZeroVolumeRef.current || 0.7 : 0;
    setVolume(nextVolume);
    engineRef.current?.setVolume(nextVolume);
  }, [volume]);

  const handleClose = useCallback(() => {
    setPlayer({ open: false });
  }, []);

  // Track completion watcher without per-tick state updates.
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      const engine = engineRef.current;
      if (!engine) return;
      const realDuration = engine.duration() ?? track.length;
      if (realDuration > 0 && engine.elapsed() >= realDuration) {
        if (loopMode === "one") {
          startTrack(trackIndex);
        } else {
          startTrack((trackIndex + 1) % playlist.length);
        }
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [loopMode, playing, startTrack, track.length, trackIndex]);

  useEffect(() => {
    return () => {
      engineRef.current?.stop();
    };
  }, []);

  return (
    <AnimatePresence>
      {open ? (
        <SignalWindow
          anchor={anchor}
          track={track}
          trackIndex={trackIndex}
          playSeq={playSeq}
          playing={playing}
          loopMode={loopMode}
          volume={volume}
          seekable={seekable}
          getSnapshot={getSnapshot}
          onTogglePlay={togglePlay}
          onSelectTrack={startTrack}
          onStepTrack={stepTrack}
          onToggleLoop={() => setLoopMode((mode) => (mode === "all" ? "one" : "all"))}
          onSeek={handleSeek}
          onVolumeChange={handleVolumeChange}
          onToggleMute={handleToggleMute}
          onClose={handleClose}
        />
      ) : null}
    </AnimatePresence>
  );
}
