import type { Metadata, Viewport } from "next";

import { fontVariables } from "@/lib/fonts";
import { site } from "@/lib/site";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { Analytics } from "@/components/site/analytics";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.brand} ${site.model} — ${site.tagline}`,
    template: `%s — ${site.brand} ${site.model}`,
  },
  description: site.description,
  applicationName: site.brandLegal,
  openGraph: {
    type: "website",
    siteName: site.brandLegal,
    title: `${site.brand} ${site.model}`,
    description: site.description,
    locale: "en_GB",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#0b0a09",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={fontVariables}>
      <body className="flex min-h-dvh flex-col bg-basalt text-bone">
        <a
          href="#main"
          className="label sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-bone focus:px-4 focus:py-3 focus:text-basalt"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <SmoothScroll />
        <Analytics />
      </body>
    </html>
  );
}
