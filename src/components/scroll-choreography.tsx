"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Shared scroll language for the homepage.
 * - [data-intro]     : hero lines rise from a mask on load (staggered by order)
 * - [data-reveal]    : fades/rises once when entering the viewport
 * - [data-rule]      : section divider draws left → right
 * - [data-parallax]  : gentle vertical drift relative to scroll (value = px)
 * Content is fully visible without JS and under reduced motion.
 */
export function ScrollChoreography() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ease = "expo.out";

    const ctx = gsap.context(() => {
      gsap.from("[data-intro]", {
        yPercent: 105,
        opacity: 0,
        duration: 1.1,
        ease,
        stagger: 0.08,
        delay: 0.05,
      });

      gsap.from("[data-intro-image]", {
        clipPath: "inset(0 0 100% 0)",
        scale: 1.04,
        duration: 1.4,
        ease,
        stagger: 0.12,
        delay: 0.2,
      });

      gsap.utils.toArray<HTMLElement>("[data-rule]").forEach((rule) => {
        gsap.from(rule, {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 1.2,
          ease,
          scrollTrigger: { trigger: rule, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 1,
          ease,
          delay: Number(el.dataset.reveal || 0),
          scrollTrigger: { trigger: el, start: "top 86%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const distance = Number(el.dataset.parallax || 40);
        gsap.fromTo(
          el,
          { y: distance * 0.5 },
          {
            y: -distance * 0.5,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
          },
        );
      });
    });

    // Fonts/images can shift layout after first measure.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, []);

  return null;
}
