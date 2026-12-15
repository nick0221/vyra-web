import type { Metadata } from "next";
import { Suspense } from "react";

import { Configurator } from "@/components/vehicle/configurator";
import { priceOf, resolveSelection } from "@/lib/catalog";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Build",
  description:
    "Specify a VYRA VELA — paint, wheels and interior. Every price is calculated on the server, and the specification lives in the address bar so it can be shared or returned to.",
  alternates: { canonical: "/configure" },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * Reads the specification out of the URL and prices it on the server. Lives
 * behind `<Suspense>` so the page still has a prerendered shell; option changes
 * happen inside a transition, so React keeps the current view instead of
 * flashing this boundary.
 */
async function Specification({ searchParams }: { searchParams: SearchParams }) {
  const selection = resolveSelection(await searchParams);
  const pricing = priceOf(selection);

  return <Configurator selection={selection} pricing={pricing} />;
}

/** Static stand-in that matches the configurator's layout, so nothing shifts. */
function SpecificationFallback() {
  return (
    <div className="grid gap-14 lg:grid-cols-12 lg:gap-10" aria-hidden="true">
      <div className="lg:col-span-7">
        <div className="aspect-[4/3] w-full bg-graphite/40 lg:aspect-[16/11]" />
      </div>
      <div className="lg:col-span-5">
        <div className="border-hairline border-t pt-6">
          <div className="h-3 w-40 bg-hairline" />
        </div>
      </div>
    </div>
  );
}

export default function ConfigurePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <>
      <section className="mx-auto w-full max-w-[1440px] px-6 pt-28 pb-12 md:px-10 lg:px-16 lg:pt-32">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <p className="label text-ash">
              {site.brand} {site.model} · Build
            </p>
            <h1 className="mt-8 max-w-[18ch] font-display text-display-lg leading-[0.94] tracking-[-0.025em] text-balance">
              Specify the car, one decision at a time.
            </h1>
          </div>

          <div className="lg:col-span-5 lg:col-start-8 lg:self-end">
            <div className="border-hairline border-t pt-8">
              <p className="max-w-[46ch] text-lg leading-relaxed text-ash">
                This is the whole of it. There is no options list to trawl through and
                nothing hidden behind a package — every choice that changes the car is
                on this page.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="Build your specification"
        className="border-hairline mx-auto w-full max-w-[1440px] border-t px-6 py-14 md:px-10 lg:px-16"
      >
        <Suspense fallback={<SpecificationFallback />}>
          <Specification searchParams={searchParams} />
        </Suspense>
      </section>

      <section className="mx-auto w-full max-w-[1440px] px-6 pb-24 md:px-10 lg:px-16">
        <p className="label border-hairline max-w-[58ch] border-t pt-6 leading-[1.9] text-ash/70">
          The specification is held in the address bar, so it can be bookmarked or sent
          on. Figures shown are indicative pre-production pricing and are not an offer.
        </p>
      </section>
    </>
  );
}
