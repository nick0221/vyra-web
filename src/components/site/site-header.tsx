"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";

import { BrandMark } from "@/components/site/brand-mark";
import { NavOverlay } from "@/components/site/nav-overlay";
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
 * That collapsing gesture is a pointer idea, so it is `md:` and up only; below
 * `md` a tap cannot hover, so the bar keeps its full width and offers a real menu
 * button instead of a chip with no links in it.
 *
 * The scroll listener is passive and rAF-throttled; it only ever flips a
 * boolean, so it costs effectively nothing per frame.
 */
export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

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
    <>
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
              ? "border-hairline bg-basalt/90 px-4 py-3 backdrop-blur-md md:max-w-[11rem] md:hover:max-w-[1440px] md:hover:px-8 lg:hover:px-16"
              : "max-w-[1440px] border-transparent bg-transparent px-5 py-4 md:px-10 lg:px-16",
          )}
        >
          <div
            className={cn(
              "hidden items-center overflow-hidden transition-[max-width,max-height,opacity] duration-500 ease-out md:flex",
              scrolled ? SIDE_COLLAPSED : SIDE_OPEN,
            )}
          >
            <nav aria-label="Primary" className="flex items-center gap-8">
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={cn(
                    "label whitespace-nowrap transition-colors hover:text-bone",
                    pathname === item.href ? "text-bone" : "text-ash",
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <Link
            href="/"
            aria-label={`${site.brand} — home`}
            className={cn(
              "flex items-center text-bone transition-[gap] duration-500 ease-out",
              scrolled
                ? "md:absolute md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:gap-0 md:group-hover/bar:gap-2.5 md:group-focus-within/bar:gap-2.5"
                : "gap-2.5",
            )}
          >
            {/* Collapsed shows the mark alone; opening the bar gives the name back
                and puts the mark away, so the chip never carries both. */}
            <BrandMark
              className={cn(
                "h-[17px] w-[17px] shrink-0 overflow-hidden transition-[max-width,opacity] duration-500 ease-out",
                scrolled
                  ? "max-w-0 opacity-0 md:max-w-[17px] md:opacity-100 md:group-hover/bar:max-w-0 md:group-hover/bar:opacity-0 md:group-focus-within/bar:max-w-0 md:group-focus-within/bar:opacity-0"
                  : "max-w-0 opacity-0",
              )}
            />
            <span
              className={cn(
                "wordmark overflow-hidden text-[15px] leading-none whitespace-nowrap transition-[max-width,opacity] duration-500 ease-out",
                scrolled
                  ? "md:max-w-0 md:opacity-0 md:group-hover/bar:max-w-[8rem] md:group-hover/bar:opacity-100 md:group-focus-within/bar:max-w-[8rem] md:group-focus-within/bar:opacity-100"
                  : "max-w-[8rem] opacity-100",
              )}
            >
              {site.brand}
            </span>
          </Link>

          <div
            className={cn(
              "hidden items-center overflow-hidden transition-[max-width,max-height,opacity] duration-500 ease-out md:flex",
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

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            className="label flex items-center gap-2.5 text-bone md:hidden"
          >
            Menu
            <span aria-hidden="true" className="flex flex-col gap-[5px]">
              <span className="block h-px w-5 bg-current" />
              <span className="block h-px w-5 bg-current" />
            </span>
          </button>
        </div>
      </header>

      <NavOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
