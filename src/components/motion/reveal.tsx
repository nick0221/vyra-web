"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * One reveal, used everywhere: a short lift and fade the first time a block
 * comes into view. Content is visible in the markup, so a visitor without
 * JavaScript — or with reduced motion — simply sees it.
 *
 * `stagger` lifts a block's direct children one after another instead of the
 * block as a whole, which is what makes a list read as a sequence rather than
 * arrive in one piece.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 18,
  stagger = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  stagger?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      gsap.from(stagger ? Array.from(element.children) : element, {
        autoAlpha: 0,
        y,
        duration: 0.8,
        delay,
        stagger,
        ease: "power2.out",
        scrollTrigger: { trigger: element, start: "top 88%", once: true },
      });
    }, element);

    return () => context.revert();
  }, [delay, y, stagger]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
