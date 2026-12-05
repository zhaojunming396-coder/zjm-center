"use client";

const GLYPHS = "░▒▓<>/\\#*+=01ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ";

function glyph() {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
}

/**
 * Resolve `from` into `to` one character at a time, calling `onFrame`
 * with the intermediate string. Returns a cancel function.
 */
export function scramble(
  to: string,
  onFrame: (value: string) => void,
  { duration = 800, onDone }: { duration?: number; onDone?: () => void } = {},
): () => void {
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    onFrame(to);
    onDone?.();
    return () => {};
  }
  const start = performance.now();
  let raf = 0;
  const tick = (now: number) => {
    const progress = Math.min(1, (now - start) / duration);
    const settled = Math.floor(progress * to.length);
    let out = "";
    for (let i = 0; i < to.length; i++) {
      const char = to[i];
      out += i < settled || char === " " ? char : glyph();
    }
    onFrame(out);
    if (progress < 1) {
      raf = requestAnimationFrame(tick);
    } else {
      onDone?.();
    }
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}
