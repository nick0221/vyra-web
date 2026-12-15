"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { BrandMark } from "@/components/site/brand-mark";
import { cn } from "@/lib/cn";
import { navigation, primaryCta, site } from "@/lib/site";

/**
 * The small-screen navigation.
 *
 * Below `md` the bar has no room for four links and a call to action, and the
 * compressed-chip behaviour is a pointer gesture that a touch device cannot
 * perform at all — so on a phone the whole site had no working menu. This is
 * that menu: a full-screen sheet, one row per route, numbered the way the rest
 * of the site numbers things.
 *
 * Escape closes it, the page behind is frozen while it is open, and every link
 * closes it on the way out. It is `md:hidden`, and the header's own nav is
 * `hidden md:flex`, so exactly one "Primary" landmark is ever exposed.
 */
export function NavOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    // Put the cursor inside the sheet, on the one control that undoes it.
    closeRef.current?.focus();

    return () => {
      root.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <div
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className={cn(
        "fixed inset-0 z-50 flex-col bg-basalt md:hidden",
        open ? "flex" : "hidden",
      )}
    >
      <div className="flex items-center justify-between px-6 py-5">
        <span className="flex items-center gap-2.5 text-bone">
          <BrandMark className="h-[18px] w-[18px]" />
          <span className="wordmark text-[15px] leading-none">{site.brand}</span>
        </span>

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="label text-ash transition-colors hover:text-bone"
        >
          Close
        </button>
      </div>

      <nav aria-label="Primary" className="flex-1 px-6 pt-10">
        <ul className="border-hairline border-t">
          {navigation.map((item) => (
            <li key={item.href} className="border-hairline border-b">
              <Link
                href={item.href}
                onClick={onClose}
                aria-current={pathname === item.href ? "page" : undefined}
                className="flex items-baseline gap-5 py-6"
              >
                <span className="label text-copper-bright">{item.index}</span>
                <span className="font-display text-4xl tracking-[-0.02em] text-bone">
                  {item.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="px-6 pb-8">
        {primaryCta && (
          <Link
            href={primaryCta.href}
            onClick={onClose}
            className="label block border border-bone/25 py-4 text-center text-bone transition-colors hover:border-bone hover:bg-bone hover:text-basalt"
          >
            {primaryCta.label}
          </Link>
        )}
        <p className="label mt-6 text-ash">{site.tagline}</p>
      </div>
    </div>
  );
}