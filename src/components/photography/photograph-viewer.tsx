"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import type { Photo } from "@/data/photography-types";
import { PhotoDetails } from "./photo-details";
import styles from "./photography.module.css";

type LoadState = "loading" | "ready" | "slow" | "error";

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function largestSource(photo: Photo) {
  if (photo.sources?.length) {
    return photo.sources.reduce((current, candidate) => current.width > candidate.width ? current : candidate);
  }
  return { src: photo.src, width: photo.width };
}

export function PhotographViewer({
  seriesTitle,
  photos,
  index,
  onClose,
  onStep,
  trigger,
}: {
  seriesTitle: string;
  photos: Photo[];
  index: number | null;
  onClose: () => void;
  onStep: (direction: number) => void;
  trigger: RefObject<HTMLButtonElement | null>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const previousOverflow = useRef("");
  const timer = useRef<number>(0);
  const geometry = useRef({
    scale: 1,
    x: 0,
    y: 0,
    baseW: 0,
    baseH: 0,
    ready: false,
    highRes: false,
    pointers: new Map<number, { x: number; y: number }>(),
    pinch: null as null | { distance: number; mid: { x: number; y: number }; scale: number; x: number; y: number },
    start: null as null | { x: number; y: number; offsetX: number; offsetY: number; scale: number },
  });
  const [retryAttempt, setRetryAttempt] = useState(0);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [level, setLevel] = useState("1×");
  const [zoomed, setZoomed] = useState(false);
  const [canZoomOut, setCanZoomOut] = useState(false);
  const [canZoomIn, setCanZoomIn] = useState(true);
  const [fitPressed, setFitPressed] = useState(true);

  const photo = index === null ? null : photos[index];
  const open = photo !== null;

  const paint = useCallback(() => {
    const frame = media.current;
    const img = image.current;
    const state = geometry.current;
    if (!frame || !img) return;
    const box = frame.getBoundingClientRect();
    const limitX = Math.max(0, (state.baseW * state.scale - box.width) / 2);
    const limitY = Math.max(0, (state.baseH * state.scale - box.height) / 2);
    state.x = clamp(state.x, -limitX, limitX);
    state.y = clamp(state.y, -limitY, limitY);
    img.style.transform = `translate(-50%, -50%) translate(${state.x}px, ${state.y}px) scale(${state.scale})`;
    const fitted = state.scale <= 1.01;
    setZoomed(!fitted);
    setLevel(fitted ? "1×" : `${Math.round(state.scale * 10) / 10}×`);
    setCanZoomOut(!fitted);
    setCanZoomIn(state.scale < Math.max(4, Math.max(1, largestSource(photos[index ?? 0]).width / (state.baseW || 1))) - 0.01);
    setFitPressed(fitted);
  }, [index, photos]);

  const layout = useCallback(() => {
    const frame = media.current;
    const img = image.current;
    const state = geometry.current;
    if (!frame || !img || !photo || !dialog.current?.open) return;
    const box = frame.getBoundingClientRect();
    state.baseW = Math.min(box.width, box.height * photo.width / photo.height);
    state.baseH = state.baseW * photo.height / photo.width;
    img.style.width = `${state.baseW}px`;
    img.style.height = `${state.baseH}px`;
    paint();
  }, [paint, photo]);

  const fit = useCallback(() => {
    geometry.current.scale = 1;
    geometry.current.x = 0;
    geometry.current.y = 0;
    paint();
  }, [paint]);

  const zoomTo = useCallback((value: number) => {
    if (!photo) return;
    const state = geometry.current;
    const native = Math.max(1, largestSource(photo).width / (state.baseW || 1));
    const next = clamp(value, 1, Math.max(4, native));
    state.x *= next / state.scale;
    state.y *= next / state.scale;
    state.scale = next;
    if (state.scale > 1.01 && !state.highRes && image.current) {
      state.highRes = true;
      image.current.removeAttribute("srcset");
      image.current.src = largestSource(photo).src;
    }
    paint();
  }, [paint, photo]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (!open) {
      if (element.open) element.close();
      return;
    }
    const returnFocus = trigger.current;
    previousOverflow.current = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    document.dispatchEvent(new CustomEvent("photography-viewer", { detail: { open: true } }));
    return () => {
      if (element.open) element.close();
      document.body.style.overflow = previousOverflow.current;
      document.dispatchEvent(new CustomEvent("photography-viewer", { detail: { open: false } }));
      returnFocus?.focus({ preventScroll: true });
    };
  }, [open, trigger]);

  useEffect(() => {
    if (!open || !photo || !image.current || !media.current) return;
    const img = image.current;
    const state = geometry.current;
    window.clearTimeout(timer.current);
    state.scale = 1;
    state.x = 0;
    state.y = 0;
    state.highRes = false;
    state.ready = false;
    state.pointers.clear();
    state.pinch = null;
    state.start = null;
    setLoadState("loading");
    img.style.opacity = "0";
    const onLoad = () => {
      window.clearTimeout(timer.current);
      state.ready = true;
      setLoadState("ready");
      img.style.opacity = "1";
      layout();
    };
    const onError = () => {
      window.clearTimeout(timer.current);
      state.ready = false;
      setLoadState("error");
    };
    img.addEventListener("load", onLoad);
    img.addEventListener("error", onError);
    layout();
    const sources = (photo.sources ?? []).filter((source) => source.width >= 960);
    img.sizes = `${Math.ceil(state.baseW)}px`;
    img.srcset = sources.map((source) => `${source.src} ${source.width}w`).join(",");
    img.src = photo.src;
    img.alt = photo.alt;
    timer.current = window.setTimeout(() => setLoadState((current) => current === "ready" ? current : "slow"), 12000);
    return () => {
      window.clearTimeout(timer.current);
      img.removeEventListener("load", onLoad);
      img.removeEventListener("error", onError);
    };
  }, [layout, open, photo, retryAttempt]);

  useEffect(() => {
    const frame = media.current;
    if (!frame || !open) return;
    const observer = new ResizeObserver(() => {
      geometry.current.scale = 1;
      geometry.current.x = 0;
      geometry.current.y = 0;
      layout();
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [layout, open]);

  const retry = () => {
    if (!photo || !image.current) return;
    image.current.removeAttribute("srcset");
    image.current.removeAttribute("src");
    setRetryAttempt((attempt) => attempt + 1);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const state = geometry.current;
    if (!state.ready || (event.target as HTMLElement).closest("button")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    state.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture(event.pointerId);
    if (state.pointers.size === 1) {
      state.start = { x: event.clientX, y: event.clientY, offsetX: state.x, offsetY: state.y, scale: state.scale };
    }
    if (state.pointers.size === 2) {
      const [a, b] = [...state.pointers.values()];
      state.pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y), mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, scale: state.scale, x: state.x, y: state.y };
      state.start = null;
    }
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = geometry.current;
    if (!state.pointers.has(event.pointerId)) return;
    state.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (state.pointers.size === 2 && state.pinch && photo) {
      const [a, b] = [...state.pointers.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const box = media.current!.getBoundingClientRect();
      const native = Math.max(1, largestSource(photo).width / (state.baseW || 1));
      const next = clamp(state.pinch.scale * distance / Math.max(1, state.pinch.distance), 1, Math.max(4, native));
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      zoomTo(next);
      state.x = mid.x - cx - (state.pinch.mid.x - cx - state.pinch.x) * next / state.pinch.scale;
      state.y = mid.y - cy - (state.pinch.mid.y - cy - state.pinch.y) * next / state.pinch.scale;
      paint();
    } else if (state.pointers.size === 1 && state.start && state.scale > 1.01) {
      state.x = state.start.offsetX + event.clientX - state.start.x;
      state.y = state.start.offsetY + event.clientY - state.start.y;
      paint();
    }
  };

  const endPointer = (event: PointerEvent<HTMLDivElement>, cancelled = false) => {
    const state = geometry.current;
    if (!state.pointers.has(event.pointerId)) return;
    const swipe = !cancelled && state.pointers.size === 1 && state.start && state.start.scale <= 1.01 && state.scale <= 1.01;
    if (swipe && state.start) {
      const dx = event.clientX - state.start.x;
      const dy = event.clientY - state.start.y;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) onStep(dx < 0 ? 1 : -1);
    }
    state.pointers.delete(event.pointerId);
    state.pinch = null;
    state.start = null;
    if (state.pointers.size === 1) {
      const remaining = [...state.pointers.values()][0];
      state.start = { ...remaining, offsetX: state.x, offsetY: state.y, scale: state.scale };
    }
  };

  const downloadName = photo?.src.split("/").pop() ?? "photograph.jpg";
  const status = loadState === "error"
    ? "This photograph could not be loaded. Retry, switch images or close the viewer."
    : loadState === "slow"
      ? "Loading is taking longer than expected. You can retry, switch images or close the viewer."
      : "Loading photograph…";

  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      aria-label="Photograph viewer"
      onClose={onClose}
      onCancel={onClose}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          onStep(event.key === "ArrowRight" ? 1 : -1);
        }
        if (event.key === "+" || event.key === "=") { event.preventDefault(); zoomTo(geometry.current.scale * 1.5); }
        if (event.key === "-") { event.preventDefault(); zoomTo(geometry.current.scale / 1.5); }
        if (event.key === "0") { event.preventDefault(); fit(); }
        if (event.key === "Tab") {
          const controls = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
        }
      }}
    >
      <div className={styles.viewerTop}>
        <span id="series-title">{seriesTitle}</span>
        <button type="button" autoFocus onClick={onClose} aria-label="Close viewer">Close ×</button>
      </div>
      <div className={styles.viewerTools} role="group" aria-label="Photograph zoom">
        <button type="button" onClick={fit} aria-pressed={fitPressed} aria-label="Fit photograph to screen">Fit</button>
        <button type="button" title="View the largest web image at its pixel size" onClick={() => { if (photo) zoomTo(Math.max(1, largestSource(photo).width / (geometry.current.baseW || 1))); }}>Web 100%</button>
        <button type="button" onClick={() => zoomTo(geometry.current.scale / 1.5)} disabled={!canZoomOut} aria-label="Zoom out">−</button>
        <output className={styles.zoomLevel} aria-live="polite" aria-label={fitPressed ? "Fit to screen" : `${level} times fit-to-screen size`}>{level}</output>
        <button type="button" onClick={() => zoomTo(geometry.current.scale * 1.5)} disabled={!canZoomIn} aria-label="Zoom in">+</button>
      </div>
      <div
        ref={media}
        className={styles.viewerMedia}
        data-zoomed={zoomed}
        onDoubleClick={() => { if (geometry.current.ready) { if (geometry.current.scale > 1.01) fit(); else zoomTo(2); } }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => endPointer(event)}
        onPointerCancel={(event) => endPointer(event, true)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={image} id="viewer-image" alt={photo?.alt ?? ""} />
        <div className={styles.loadState} hidden={loadState === "ready"} role="status">
          <p>{status}</p>
          <button type="button" hidden={loadState === "loading" || loadState === "ready"} onClick={retry}>Retry image</button>
        </div>
      </div>
      <div className={styles.viewerCaption}>
        <div className={styles.viewerCaptionText}>
          <span>{photo?.alt ?? ""}</span>
          {photo ? <PhotoDetails photo={photo} /> : null}
        </div>
        <a href={photo?.src ?? "#"} download={downloadName}>Download web image</a>
      </div>
      <div className={styles.viewerBottom}>
        <button type="button" onClick={() => onStep(-1)} aria-label="Previous photograph">←</button>
        <span aria-live="polite">{index === null ? "" : `${index + 1} / ${photos.length}`}</span>
        <button type="button" onClick={() => onStep(1)} aria-label="Next photograph">→</button>
      </div>
    </dialog>
  );
}
