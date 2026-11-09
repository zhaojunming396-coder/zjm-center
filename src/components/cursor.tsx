"use client";

import { motion, useMotionValue } from "framer-motion";
import { useEffect, useState } from "react";

export function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const [mode, setMode] = useState("default");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const eligible = window.matchMedia(
      "(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const move = (event: PointerEvent) => {
      if (!eligible.matches || event.pointerType === "touch") return;
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);
      document.documentElement.classList.add("custom-cursor");
      const target = event.target as HTMLElement;
      setMode(
        target.closest("[data-cursor='view']")
          ? "view"
          : target.closest("a, button")
            ? "link"
            : "default",
      );
    };
    const hide = () => {
      setVisible(false);
      document.documentElement.classList.remove("custom-cursor");
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    eligible.addEventListener("change", hide);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      eligible.removeEventListener("change", hide);
      document.documentElement.classList.remove("custom-cursor");
    };
  }, [x, y]);

  return (
    <motion.div
      aria-hidden="true"
      className={`site-cursor cursor-${mode}`}
      style={{ left: x, top: y, opacity: visible ? 1 : 0 }}
    >
      <span>{mode === "view" ? "VIEW" : ""}</span>
    </motion.div>
  );
}
