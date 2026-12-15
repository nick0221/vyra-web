import type { Metadata } from "next";

import { Reveal } from "@/components/motion/reveal";
import { DesignExplorer } from "@/components/vehicle/design-explorer";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Design",
  description:
    "Six decisions that define the VYRA VELA — lighting, glazing, shoulder, sill, chassis and tail — explored on the model itself.",
};

export default function DesignPage() {
  return (
    <>
      <section className="mx-auto w-full max-w-[1440px] px-6 pt-28 pb-16 md:px-10 lg:px-16 lg:pt-32">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="label text-ash">
              {site.brand} {site.model} · Design
            </p>
            <h1 className="mt-8 max-w-[16ch] font-display text-display-lg leading-[0.94] tracking-[-0.025em] text-balance">
              Six decisions, drawn once.
            </h1>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 lg:self-end">
            <div className="border-hairline border-t pt-8">
              <p className="max-w-[48ch] text-lg leading-relaxed text-ash">
                Nothing on this car exists twice. Each part below was decided once and
                then left alone — rotate the model and select a marker to see what it
                had to justify.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="explorer-heading"
        className="border-hairline mx-auto w-full max-w-[1440px] border-t px-6 py-16 md:px-10 lg:px-16"
      >
        <h2 id="explorer-heading" className="sr-only">
          Explore the model
        </h2>
        <Reveal>
          <DesignExplorer />
        </Reveal>
      </section>

      <section className="mx-auto w-full max-w-[1440px] px-6 pb-24 md:px-10 lg:px-16">
        <p className="label border-hairline max-w-[54ch] border-t pt-6 leading-[1.9] text-ash/70">
          Model shown is a pre-production form study. Colours and finishes shown are
          indicative.
        </p>
      </section>
    </>
  );
}
