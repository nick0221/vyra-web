import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { BrandMark } from "@/components/site/brand-mark";
import { site, navigation, primaryCta } from "@/lib/site";

const legalLinks = [
  { href: "/legal", label: "Legal" },
  { href: "/legal#privacy", label: "Privacy" },
  { href: "/legal#cookies", label: "Cookies" },
];

/**
 * A closing statement rather than a link dump: the wordmark, the one thing this
 * page sells, said again at the scale it deserves, with the navigation fanned out
 * above it. The oversized mark is decorative and clipped to the container, so it
 * never introduces horizontal scroll on a narrow viewport.
 *
 * The blocks assemble top-down as the footer arrives, each a beat behind the one
 * before it, and the ghost mark drifts up out of the bottom edge. These are
 * one-shot reveals rather than scrubbed ones: the footer is the end of the page,
 * so a scrub window here would run out of scroll before it finished and leave the
 * last rows stranded half-lit. Hence `start="top 95%"` — a late trigger is safe
 * once-only, and unsafe scrubbed.
 */
export function SiteFooter() {
  return (
    <footer className="border-hairline relative mt-32 overflow-hidden border-t">
      <Reveal
        className="pointer-events-none absolute inset-x-0 bottom-0 select-none"
        y={64}
        start="top 95%"
      >
        <span
          aria-hidden="true"
          className="wordmark block px-6 text-[clamp(3.5rem,18vw,15rem)] leading-[0.78] text-bone/[0.22] [mask-image:linear-gradient(to_top,black_30%,transparent)] md:px-10 lg:px-16"
        >
          {site.brand}
        </span>
      </Reveal>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 md:px-10 lg:px-16">
        <div className="grid gap-12 py-16 md:grid-cols-12 md:gap-8">
          <Reveal className="md:col-span-5" y={22} start="top 95%">
            <Link href="/" className="flex items-center gap-3 text-bone">
              <BrandMark className="h-[22px] w-[22px] shrink-0" />
              <span className="wordmark text-xl leading-none">{site.brand}</span>
            </Link>
            <p className="mt-6 max-w-[34ch] text-sm leading-relaxed text-ash">
              {site.tagline} Built to order in small numbers, and signed at completion.
            </p>
          </Reveal>

          <Reveal
            className="md:col-span-3 md:col-start-7"
            selector="li"
            stagger={0.07}
            delay={0.08}
            start="top 95%"
          >
            <nav aria-label="Explore">
              <p className="label text-ash">Explore</p>
              <ul className="mt-6 space-y-3.5">
                {navigation.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-ash transition-colors hover:text-bone"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </Reveal>

          <Reveal
            className="md:col-span-3"
            selector="li"
            stagger={0.07}
            delay={0.16}
            start="top 95%"
          >
            <nav aria-label="Legal">
              <p className="label text-ash">The small print</p>
              <ul className="mt-6 space-y-3.5">
                {legalLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-ash transition-colors hover:text-bone"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </Reveal>
        </div>

        {primaryCta && (
          <Reveal
            className="border-hairline flex flex-col gap-6 border-t py-10 md:flex-row md:items-center md:justify-between"
            delay={0.12}
            start="top 95%"
          >
            <p className="label text-ash">{site.model} · Prototype 001 · Available to order</p>
            <Link
              href={primaryCta.href}
              className="label inline-flex w-fit items-center gap-3 border border-bone/25 px-6 py-3.5 text-bone transition-colors hover:border-bone hover:bg-bone hover:text-basalt"
            >
              {primaryCta.label}
            </Link>
          </Reveal>
        )}

        <Reveal
          className="border-hairline flex flex-col gap-3 border-t py-10 md:flex-row md:items-center md:justify-between"
          delay={0.2}
          start="top 95%"
        >
          <p className="label text-ash">
            © 2026 {site.brandLegal} · A fictional marque
          </p>
          <p className="label text-ash">
            Performance figures shown are pre-production.
          </p>
        </Reveal>
      </div>
    </footer>
  );
}