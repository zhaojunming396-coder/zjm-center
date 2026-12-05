"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { requestDecode, setLcd, useLcd } from "@/lib/lcd-store";
import { getPlayer } from "@/lib/player-store";
import { scramble } from "@/lib/scramble";
import styles from "./lcd-status.module.css";

function routeReadout(pathname: string): string {
  if (pathname.startsWith("/photography/")) return "01 / ARCHIVE · SERIES";
  if (pathname.startsWith("/photography")) return "01 / ARCHIVE · INDEX";
  if (pathname.startsWith("/work/")) return "02 / BUILD · CASE FILE";
  return "00 / STANDBY";
}

/**
 * Small dot-matrix style status window in the header.
 * Reads `data-lcd` from whichever section crosses the upper third of the viewport.
 * Triple-click unlocks the hidden cipher.
 */
export function LcdStatus() {
  const pathname = usePathname();
  const { section, override, decoded } = useLcd();
  const target = override ?? (decoded && !override ? `${section} · DECODED` : section);
  const [shown, setShown] = useState(target);
  const clicks = useRef<number[]>([]);

  useEffect(() => {
    setLcd({
      section: routeReadout(pathname),
      ...(getPlayer().playing ? {} : { override: null }),
    });
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-lcd]"));
    if (nodes.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const value = visible[0]?.target.getAttribute("data-lcd");
        if (value) setLcd({ section: value });
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => scramble(target, setShown, { duration: 420 }), [target]);

  const onClick = () => {
    const now = performance.now();
    clicks.current = [...clicks.current.filter((t) => now - t < 700), now];
    if (clicks.current.length >= 3) {
      clicks.current = [];
      requestDecode();
      document.getElementById("specimen")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <button
      type="button"
      className={styles.lcd}
      onClick={onClick}
      aria-label={`Status: ${target}`}
      data-decoded={decoded || undefined}
    >
      <span className={styles.led} aria-hidden="true" />
      <span className={styles.readout} aria-hidden="true">
        {shown}
      </span>
    </button>
  );
}
