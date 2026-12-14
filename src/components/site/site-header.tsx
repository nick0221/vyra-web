"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";
import { navigation, primaryCta, site } from "@/lib/site";

const SCROLL_THRESHOLD = 24;

/**
 * Transparent over the hero, solid bone-on-basalt once scrolled.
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
        "fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300",
        scrolled
          ? "border-hairline border-b bg-basalt/95 backdrop-blur-md"
          : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between px-6 md:px-10 lg:px-16">
        <Link
          href="/"
          className="label text-[13px] tracking-[0.32em] text-bone"
          aria-label={`${site.brand} — home`}
        >
          {site.brand}
        </Link>

        {navigation.length > 0 && (
          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="label text-ash transition-colors hover:text-bone"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-6">
          <span className="label hidden text-ash sm:inline" aria-hidden="true">
            {site.model} · 001
          </span>
          {primaryCta && (
            <Link
              href={primaryCta.href}
              className="label border border-bone/25 px-4 py-2.5 text-bone transition-colors hover:border-bone hover:bg-bone hover:text-basalt"
            >
              {primaryCta.label}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
