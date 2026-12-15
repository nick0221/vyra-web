import type { Metadata } from "next";
import Link from "next/link";

import { buttonStyles } from "@/components/ui/button";
import { navigation, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Not found",
};

/**
 * The 404. Without this the framework serves its own bare page, which is the one
 * screen on the site that would not look like the site. Kept to the same
 * hairline-and-mono grammar as every other route.
 */
export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[68vh] w-full max-w-[1440px] flex-col justify-center px-6 pt-32 pb-24 md:px-10 lg:px-16">
      <p className="label text-ash">
        {site.brand} · 404
      </p>

      <h1 className="mt-8 max-w-[20ch] font-display text-display-lg leading-[0.94] tracking-[-0.025em] text-balance">
        This page is not on the road.
      </h1>

      <p className="mt-8 max-w-[48ch] text-lg leading-relaxed text-ash">
        The link may be old, or the page may not exist yet. Either way, the car is
        still where you left it.
      </p>

      <div className="mt-10 flex flex-wrap items-center gap-4">
        <Link href="/" className={buttonStyles("primary")}>
          Back to the {site.model}
        </Link>
        <Link href="/configure" className={buttonStyles("quiet")}>
          Build a specification
        </Link>
      </div>

      <nav aria-label="Site" className="border-hairline mt-16 border-t pt-6">
        <ul className="flex flex-wrap gap-x-8 gap-y-3">
          {navigation.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="label text-ash transition-colors hover:text-bone"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
