import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { BookingForm, SpecificationSummary } from "@/components/vehicle/booking-form";
import { priceOf, resolveSelection } from "@/lib/catalog";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Book a viewing",
  description:
    "Request a private viewing of the VYRA VELA at a VYRA showroom. Bring a specification from the configurator, or start from the standard car.",
  alternates: { canonical: "/book" },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function BookingSection({ searchParams }: { searchParams: SearchParams }) {
  // `new Date()` needs a request-time boundary of its own, or prerendering flags it.
  await connection();

  const params = await searchParams;
  const selection = resolveSelection(params);
  const pricing = priceOf(selection);
  const minDate = new Date().toISOString().slice(0, 10);
  const defaultShowroom = typeof params.showroom === "string" ? params.showroom : undefined;

  return (
    <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-7">
        <BookingForm
          selection={selection}
          pricing={pricing}
          minDate={minDate}
          defaultShowroom={defaultShowroom}
        />
      </div>
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-24">
          <SpecificationSummary selection={selection} pricing={pricing} />
        </div>
      </div>
    </div>
  );
}

function BookingFallback() {
  return (
    <div className="grid gap-14 lg:grid-cols-12 lg:gap-10" aria-hidden="true">
      <div className="lg:col-span-7">
        <div className="border-hairline border-t pt-8">
          <div className="h-3 w-48 bg-hairline" />
        </div>
      </div>
      <div className="lg:col-span-5">
        <div className="border-hairline border-t pt-6">
          <div className="h-3 w-32 bg-hairline" />
        </div>
      </div>
    </div>
  );
}

export default function BookPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <section className="mx-auto w-full max-w-[1440px] px-6 pt-28 pb-12 md:px-10 lg:px-16 lg:pt-32">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <p className="label text-ash">
              {site.brand} {site.model} · Viewing
            </p>
            <h1 className="mt-8 max-w-[16ch] font-display text-display-lg leading-[0.94] tracking-[-0.025em] text-balance">
              Come and sit in it.
            </h1>
          </div>

          <div className="lg:col-span-5 lg:col-start-8 lg:self-end">
            <div className="border-hairline border-t pt-8">
              <p className="max-w-[46ch] text-lg leading-relaxed text-ash">
                A viewing is an hour with the car and one of the people who builds it.
                Tell us where suits you and we will confirm within a working day.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="Request a viewing"
        className="border-hairline mx-auto w-full max-w-[1440px] border-t px-6 py-14 md:px-10 lg:px-16"
      >
        <Suspense fallback={<BookingFallback />}>
          <BookingSection searchParams={searchParams} />
        </Suspense>
      </section>

      <section className="mx-auto w-full max-w-[1440px] px-6 pb-24 md:px-10 lg:px-16">
        <p className="label border-hairline max-w-[58ch] border-t pt-6 leading-[1.9] text-ash/70">
          Demo build: your request is recorded locally on this server and the
          confirmation is written to its log rather than emailed. No data leaves the
          machine.
        </p>
      </section>
    </>
  );
}
