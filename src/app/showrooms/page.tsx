import type { Metadata } from "next";
import Link from "next/link";

import { buttonStyles } from "@/components/ui/button";
import { site } from "@/lib/site";
import { showrooms } from "@/lib/showrooms";

export const metadata: Metadata = {
  title: "Showrooms",
  description:
    "Three VYRA showrooms — London, Zürich and Milan. Book an hour with the car and one of the people who builds it.",
};

export default function ShowroomsPage() {
  return (
    <>
      <section className="mx-auto w-full max-w-[1440px] px-6 pt-28 pb-12 md:px-10 lg:px-16 lg:pt-32">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <p className="label text-ash">
              {site.brand} {site.model} · Showrooms
            </p>
            <h1 className="mt-8 max-w-[16ch] font-display text-display-lg leading-[0.94] tracking-[-0.025em] text-balance">
              Three rooms, one car.
            </h1>
          </div>

          <div className="lg:col-span-5 lg:col-start-8 lg:self-end">
            <div className="border-hairline border-t pt-8">
              <p className="max-w-[46ch] text-lg leading-relaxed text-ash">
                We keep one car in each. No sales floor, no queue — an appointment is
                an hour, and the car is yours for it.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="showrooms-heading"
        className="border-hairline mx-auto w-full max-w-[1440px] border-t px-6 py-16 md:px-10 lg:px-16"
      >
        <h2 id="showrooms-heading" className="sr-only">
          Our showrooms
        </h2>

        <ol>
          {showrooms.map((showroom, index) => (
            <li
              key={showroom.id}
              className="border-hairline grid gap-6 border-b py-10 first:border-t first:pt-10 lg:grid-cols-12 lg:items-baseline"
            >
              <span className="label text-copper-bright lg:col-span-1">
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className="lg:col-span-4">
                <h3 className="font-display text-3xl leading-none tracking-[-0.015em]">
                  {showroom.city}
                </h3>
                <p className="label mt-3 text-ash">{showroom.country}</p>
              </div>

              <p className="text-base text-ash lg:col-span-4">{showroom.address}</p>

              <div className="lg:col-span-3 lg:justify-self-end">
                <Link
                  href={`/book?showroom=${showroom.id}`}
                  className={buttonStyles("quiet")}
                >
                  Request a viewing
                </Link>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto w-full max-w-[1440px] px-6 pb-24 md:px-10 lg:px-16">
        <p className="label border-hairline max-w-[58ch] border-t pt-6 leading-[1.9] text-ash/70">
          Showroom addresses are fictional and part of the demo. No real location is
          represented.
        </p>
      </section>
    </>
  );
}