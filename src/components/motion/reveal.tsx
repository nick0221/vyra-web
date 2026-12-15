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
 * arrive in one piece. `selector` staggers matching descendants instead, for
 * blocks whose children are wrappers rather than the things being read.
 *
 * `scrub` binds the same motion to scroll position instead of playing it once:
 * the block resolves as the visitor scrolls through it, and un-resolves on the
 * way back. Use it where the movement should feel like a consequence of reading
 * rather than an entrance — a list of principles, say, so the last one only
 * arrives once the first has been read.
 *
 * `start` moves the trigger line. The default suits content with page left below
 * it; blocks at the very foot — the footer — need a lower one, because a scrubbed
 * or late trigger there can never complete: there is no scroll left to finish it.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 18,
  stagger = 0,
  selector,
  scrub = false,
  start = "top 88%",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  stagger?: number;
  selector?: string;
  scrub?: boolean;
  start?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const matches = selector ? Array.from(element.querySelectorAll(selector)) : [];
    const targets = matches.length
      ? matches
      : stagger
        ? Array.from(element.children)
        : element;

    const context = gsap.context(() => {
      gsap.from(targets, {
        autoAlpha: 0,
        y,
        duration: 0.8,
        delay,
        stagger,
        ease: "power2.out",
        // Scrubbed runs get a fixed scroll distance rather than a once-only
        // trigger, so a short block still takes a sensible amount of reading.
        scrollTrigger: scrub
          ? { trigger: element, start, end: "+=85%", scrub: 0.4 }
          : { trigger: element, start, once: true },
      });
    }, element);

    return () => context.revert();
  }, [delay, y, stagger, selector, scrub, start]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
