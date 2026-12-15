"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Scroll distance, in pixels, over which the statement has fully receded. */
const SPAN = 260;

/**
 * The opening statement, which shrinks and fades out of the way as the visitor
 * scrolls into the 3D stage — the car gets the frame without the text sitting on
 * top of it.
 *
 * The value is written straight to the node each frame (transform and opacity
 * only), so this costs no React renders and stays on the compositor. Under
 * reduced motion nothing is touched and the statement simply scrolls away.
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
      const scale = 1 - 0.42 * progress;

      element.style.transform = `translate3d(0, ${(-20 * progress).toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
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
    <div ref={ref} className="origin-top-left will-change-transform">
      {children}
    </div>
  );
}