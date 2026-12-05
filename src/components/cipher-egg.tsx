"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { registerDecoder, setLcd, useLcd } from "@/lib/lcd-store";
import { scramble } from "@/lib/scramble";
import styles from "./cipher-egg.module.css";

const SEALED = "0x4A·5A ░▒▓ ｼｸﾞﾅﾙ // SPECIMEN 00 ░▒▓ SEALED";
const MESSAGE = "Between the image and the sound, I keep looking for the part that stays.";

/**
 * Specimen N° 00 — a sealed line that resolves on click
 * (or via triple-click on the header LCD).
 */
export function CipherEgg() {
  const { decoded } = useLcd();
  const [text, setText] = useState(SEALED);
  const [busy, setBusy] = useState(false);
  const cancel = useRef<() => void>(() => {});
  const busyRef = useRef(false);

  const run = useCallback(() => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setLcd({ override: "SPECIMEN 00 · DECODING…" });
    cancel.current = scramble(MESSAGE, setText, {
      duration: 1100,
      onDone: () => {
        busyRef.current = false;
        setBusy(false);
        setLcd({ decoded: true, override: "HELLO · SIGNAL LOCKED" });
        window.setTimeout(() => setLcd({ override: null }), 2600);
      },
    });
  }, []);

  const decode = () => {
    if (busyRef.current) return;
    if (decoded) {
      // Re-seal on second activation so it can be replayed.
      cancel.current();
      setLcd({ decoded: false, override: null });
      cancel.current = scramble(SEALED, setText, { duration: 420 });
      return;
    }
    run();
  };

  useEffect(() => {
    registerDecoder(run);
    return () => {
      registerDecoder(null);
      cancel.current();
    };
  }, [run]);

  return (
    <div className={styles.specimen} id="specimen" data-reveal>
      <div className={styles.label}>
        <span>SPECIMEN N° 00</span>
        <span>{decoded ? "PRIVATE · OPEN" : "PRIVATE · SEALED"}</span>
      </div>
      <p className={`${styles.line}${decoded ? ` ${styles.open}` : ""}`} aria-live="polite">
        {decoded || busy ? text : <span aria-hidden="true">{text}</span>}
        {!decoded && !busy ? <span className="sr-only">Sealed message</span> : null}
      </p>
      <button type="button" className={styles.action} onClick={decode} disabled={busy}>
        {decoded ? "Seal again" : busy ? "Decoding…" : "Click to decode"} <span aria-hidden="true">↗</span>
      </button>
    </div>
  );
}
