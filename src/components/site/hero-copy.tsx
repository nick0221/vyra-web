"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Scroll distance, in pixels, over which the statement has fully receded. */
const SPAN = 340;

/** How far the statement lifts as it goes. Kept small so it drifts, not exits. */
const LIFT = 48;

/**
 * The opening statement, which drifts up and dissolves as the visitor scrolls
 * into the 3D stage, so the car gets the frame unobstructed.
 *
 * Deliberately transform-and-opacity only, and no scaling: scaling a two-column
 * block from one corner shears the columns apart, which reads as a glitch rather
 * than a recede. Nothing here animates layout, so it stays on the compositor and
 * costs no React renders. Under reduced motion it is not touched at all.
 */
export function HeroCopy({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const progress = Math.min(1, Math.max(0, window.scrollY / SPAN));

      element.style.transform = `translate3d(0, ${(-LIFT * progress).toFixed(1)}px, 0)`;
      element.style.opacity = (1 - progress).toFixed(3);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className="will-change-[transform,opacity]">
      {children}
    </div>
  );
}
