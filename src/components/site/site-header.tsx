"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";

import { cn } from "@/lib/cn";
import { navigation, primaryCta, site } from "@/lib/site";

/** Scroll distance after which the bar collapses to the brand chip. */
const SCROLL_THRESHOLD = 24;

/**
 * The two side groups of the bar. They carry the width and the height, so
 * collapsing them is what lets the bar shrink to the brand alone; growing them
 * back on hover reopens it. `overflow-hidden` is what makes the box animate
 * cleanly instead of reflowing the brand mid-transition.
 *
 * Keyboard users get the same thing through `focus-within`: tabbing into a link
 * opens the bar rather than sending focus to something invisible.
 */
const SIDE_COLLAPSED =
  "max-w-0 max-h-0 opacity-0 group-hover/bar:max-w-[44rem] group-hover/bar:max-h-24 group-hover/bar:opacity-100 group-focus-within/bar:max-w-[44rem] group-focus-within/bar:max-h-24 group-focus-within/bar:opacity-100";

const SIDE_OPEN = "max-w-[44rem] max-h-24 opacity-100";

/**
 * Transparent over the hero; once scrolled the whole bar compresses to a
 * floating brand chip centred at the top. The brand stays pinned to the centre
 * of the bar in that mode, so hovering or focusing grows the bar symmetrically
 * around it and restores the full width — links left, model and call to action
 * right. No separate overlay, no scroll lock.
 *
 * The scroll listener is passive and rAF-throttled; it only ever flips a
 * boolean, so it costs effectively nothing per frame.
 */
export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > SCROLL_THRESHOLD);
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 flex justify-center transition-[padding] duration-500 ease-out",
        scrolled ? "px-4 pt-3" : "px-0 pt-0",
      )}
    >
      <div
        style={{ "--intro-delay": "80ms" } as CSSProperties}
        className={cn(
          "intro group/bar relative flex w-full items-center justify-between overflow-hidden border transition-[max-width,padding,background-color,border-color] duration-500 ease-out",
          scrolled
            ? "max-w-[11rem] border-hairline bg-basalt/90 px-4 py-3 backdrop-blur-md hover:max-w-[1440px] hover:px-6 hover:py-3 md:hover:px-10 lg:hover:px-16"
            : "max-w-[1440px] border-transparent bg-transparent px-6 py-4 md:px-10 lg:px-16",
        )}
      >
        <div
          className={cn(
            "flex items-center overflow-hidden transition-[max-width,max-height,opacity] duration-500 ease-out",
            scrolled ? SIDE_COLLAPSED : SIDE_OPEN,
          )}
        >
          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="label whitespace-nowrap text-ash transition-colors hover:text-bone"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <Link
          href="/"
          className={cn(
            "label text-[13px] tracking-[0.32em] whitespace-nowrap text-bone",
            scrolled && "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
          )}
          aria-label={`${site.brand} — home`}
        >
          {site.brand}
        </Link>

        <div
          className={cn(
            "flex items-center overflow-hidden transition-[max-width,max-height,opacity] duration-500 ease-out",
            scrolled ? SIDE_COLLAPSED : SIDE_OPEN,
          )}
        >
          <div className="flex items-center gap-6">
            <span
              className="label hidden whitespace-nowrap text-ash sm:inline"
              aria-hidden="true"
            >
              {site.model} · 001
            </span>
            {primaryCta && (
              <Link
                href={primaryCta.href}
                className="label whitespace-nowrap border border-bone/25 px-4 py-2.5 text-bone transition-colors hover:border-bone hover:bg-bone hover:text-basalt"
              >
                {primaryCta.label}
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
