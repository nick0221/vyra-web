import Link from "next/link";

import { site } from "@/lib/site";

const footerLinks = [
  { href: "/showrooms", label: "Showrooms" },
  { href: "/contact", label: "Contact" },
  { href: "/legal", label: "Legal" },
];

export function SiteFooter() {
  return (
    <footer className="border-hairline mt-32 border-t">
      <div className="mx-auto w-full max-w-[1440px] px-6 py-12 md:px-10 lg:px-16">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="label text-[13px] tracking-[0.32em]">{site.brand}</p>
            <p className="mt-3 max-w-[34ch] text-sm text-ash">{site.tagline}</p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="label text-ash transition-colors hover:text-bone"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col gap-2 md:items-end">
            <p className="label text-ash">
              {site.brandLegal} · Concept build
            </p>
            <p className="label text-ash/70">
              Performance figures shown are pre-production.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}