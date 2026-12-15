import type { Metadata } from "next";
import type { CSSProperties } from "react";

import { Reveal } from "@/components/motion/reveal";
import { HeroCopy } from "@/components/site/hero-copy";
import { ScrollStage } from "@/components/site/scroll-stage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `${site.brand} ${site.model}`,
  description: site.description,
};

/** Where each block sits in the page-load stagger. */
const at = (ms: number) => ({ "--intro-delay": `${ms}ms` }) as CSSProperties;

const principles = [
  {
    index: "01",
    title: "Body",
    body: "One uninterrupted shoulder line from lamp to tail. No vents that do not cool, no creases that do not stiffen.",
  },
  {
    index: "02",
    title: "Cabin",
    body: "Wool, open-pore timber and machined aluminium. Materials chosen for how they age rather than how they photograph.",
  },
  {
    index: "03",
    title: "Assembly",
    body: "Each car is built to order and signed at completion. Volume is deliberately limited by the number of people who can build one well.",
  },
] as const;

/**
 * Structured data. No `offers` block on purpose: this is a fictional car, and
 * publishing a price to search engines would be a claim the site cannot support.
 */
const structuredData = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: `${site.brand} ${site.model}`,
  brand: { "@type": "Brand", name: site.brand },
  description: site.description,
} as const;

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <section className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pt-28 pb-16 md:px-10 lg:px-16 lg:pt-32">
        <HeroCopy>
          <div
            className="intro border-hairline flex items-baseline justify-between gap-6 border-b pb-6"
            style={at(140)}
          >
            <p className="label text-ash">
              {site.brand} · {site.model}
            </p>
            <p className="label hidden text-ash sm:block">
              Electric grand tourer · Prototype 001
            </p>
          </div>

          <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-8">
            <h1
              className="intro max-w-[15ch] font-display text-display-lg leading-[0.92] tracking-[-0.025em] text-balance lg:col-span-7"
              style={at(240)}
            >
              A grand tourer, made slowly.
            </h1>

            <p
              className="intro max-w-[44ch] text-lg leading-relaxed text-ash lg:col-span-5"
              style={at(360)}
            >
              VELA is a low-volume electric grand tourer built around restraint — a
              single-piece body, a hand-finished cabin, and no surface that exists
              only to be noticed.
            </p>
          </div>
        </HeroCopy>
      </section>

      <div className="intro-fade" style={at(180)}>
        <ScrollStage />
      </div>

      <section
        aria-labelledby="principles-heading"
        className="mx-auto w-full max-w-[1440px] px-6 py-24 md:px-10 lg:px-16"
      >
        <div className="grid gap-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-4" scrub>
            <p className="label text-ash">Design intent</p>
            <h2
              id="principles-heading"
              className="mt-6 font-display text-display-md leading-[1.05] tracking-[-0.015em] text-balance"
            >
              Less surface. More intent.
            </h2>
            <p className="mt-8 max-w-[40ch] text-base leading-relaxed text-ash">
              Three decisions define the car before any styling begins. Everything
              afterwards is a consequence of them.
            </p>
          </Reveal>

          <Reveal
            className="lg:col-span-7 lg:col-start-6"
            selector="li"
            stagger={0.22}
            scrub
          >
            <ol>
              {principles.map((principle) => (
                <li key={principle.index} className="border-hairline border-t py-8 first:border-t-0 first:pt-0">
                  <div className="flex flex-col gap-4 md:flex-row md:gap-10">
                    <span className="label w-8 shrink-0 text-copper-bright">
                      {principle.index}
                    </span>
                    <div>
                      <h3 className="font-display text-2xl tracking-[-0.01em]">
                        {principle.title}
                      </h3>
                      <p className="mt-3 max-w-[54ch] text-base leading-relaxed text-ash">
                        {principle.body}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>
    </>
  );
}
