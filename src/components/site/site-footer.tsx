import Link from "next/link";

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
 */
export function SiteFooter() {
  return (
    <footer className="border-hairline mt-32 border-t">
      <div className="mx-auto w-full max-w-[1440px] px-6 md:px-10 lg:px-16">
        <div className="grid gap-12 py-16 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <Link href="/" className="flex items-center gap-3 text-bone">
              <BrandMark className="h-[22px] w-[22px] shrink-0" />
              <span className="wordmark text-xl leading-none">{site.brand}</span>
            </Link>
            <p className="mt-6 max-w-[34ch] text-sm leading-relaxed text-ash">
              {site.tagline} Built to order in small numbers, and signed at completion.
            </p>
          </div>

          <nav aria-label="Explore" className="md:col-span-3 md:col-start-7">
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

          <nav aria-label="Legal" className="md:col-span-3">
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
        </div>

        {primaryCta && (
          <div className="border-hairline flex flex-col gap-6 border-t py-10 md:flex-row md:items-center md:justify-between">
            <p className="label text-ash">{site.model} · Prototype 001 · Available to order</p>
            <Link
              href={primaryCta.href}
              className="label inline-flex w-fit items-center gap-3 border border-bone/25 px-6 py-3.5 text-bone transition-colors hover:border-bone hover:bg-bone hover:text-basalt"
            >
              {primaryCta.label}
            </Link>
          </div>
        )}

        <div
          aria-hidden="true"
          className="border-hairline overflow-hidden border-t pt-8 pb-10"
        >
          <span className="wordmark block text-[clamp(3.5rem,17vw,13rem)] leading-[0.82] text-bone/[0.12]">
            {site.brand}
          </span>
        </div>

        <div className="border-hairline flex flex-col gap-3 border-t py-8 md:flex-row md:items-center md:justify-between">
          <p className="label text-ash">
            © 2026 {site.brandLegal} · A fictional marque
          </p>
          <p className="label text-ash">
            Performance figures shown are pre-production.
          </p>
        </div>
      </div>
    </footer>
  );
}
