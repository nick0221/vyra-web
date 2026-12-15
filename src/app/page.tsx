import type { Metadata } from "next";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { ChapterNarrative } from "@/components/site/chapter-narrative";
import { VehicleViewer } from "@/components/three/vehicle-viewer";
import { buttonStyles } from "@/components/ui/button";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `${site.brand} ${site.model}`,
  description: site.description,
};

const figures = [
  { label: "Range", value: "482", unit: "mi" },
  { label: "0–62 mph", value: "3.1", unit: "s" },
  { label: "Peak output", value: "918", unit: "hp" },
  { label: "Kerb weight", value: "1,940", unit: "kg" },
] as const;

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

      <section className="mx-auto w-full max-w-[1440px] px-6 pt-28 pb-16 md:px-10 lg:px-16 lg:pt-32">
        <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6 xl:col-span-5">
            <p className="label text-ash">
              {site.brand} · {site.model} · Grand tourer
            </p>

            <h1 className="mt-8 max-w-[18ch] font-display text-display-lg leading-[0.92] tracking-[-0.025em] text-balance">
              A grand tourer, made slowly.
            </h1>

            <div className="mt-10 border-t border-hairline pt-8">
              <p className="max-w-[46ch] text-lg leading-relaxed text-ash">
                VELA is a low-volume electric grand tourer built around restraint — a
                single-piece body, a hand-finished cabin, and no surface that exists
                only to be noticed.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link href="/configure" className={buttonStyles("primary")}>
                  Build your VELA
                </Link>
                <Link href="/book" className={buttonStyles("quiet")}>
                  Book a viewing
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 xl:col-span-7">
            <div className="relative aspect-[4/3] w-full lg:aspect-[16/10]">
              <VehicleViewer />
              <p className="label pointer-events-none absolute inset-x-0 bottom-0 hidden text-center text-ash/60 md:block">
                Drag to rotate
              </p>
            </div>
          </div>
        </div>

        <p className="label mt-10 border-t border-hairline pt-6 text-ash/70">
          Pre-production figures
        </p>
      </section>

      <ChapterNarrative />

      <section
        aria-labelledby="figures-heading"
        className="border-hairline mx-auto w-full max-w-[1440px] border-t px-6 py-16 md:px-10 lg:px-16"
      >
        <h2 id="figures-heading" className="sr-only">
          Vehicle figures
        </h2>
        <Reveal>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4">
            {figures.map((figure) => (
              <div key={figure.label} className="border-hairline border-t pt-4">
                <dt className="label text-ash">{figure.label}</dt>
                <dd className="spec-figure mt-3 flex items-baseline gap-1 text-3xl text-bone">
                  {figure.value}
                  <span className="label text-ash">{figure.unit}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      <section
        aria-labelledby="principles-heading"
        className="mx-auto w-full max-w-[1440px] px-6 py-24 md:px-10 lg:px-16"
      >
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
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
          </div>

          <Reveal className="lg:col-span-7 lg:col-start-6">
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
