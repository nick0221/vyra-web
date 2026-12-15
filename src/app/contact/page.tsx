import type { Metadata } from "next";
import Link from "next/link";

import { ContactForm } from "@/components/site/contact-form";
import { buttonStyles } from "@/components/ui/button";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Write to VYRA — about the car, a specification, or an existing viewing request.",
};

export default function ContactPage() {
  return (
    <>
      <section className="mx-auto w-full max-w-[1440px] px-6 pt-28 pb-12 md:px-10 lg:px-16 lg:pt-32">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <p className="label text-ash">
              {site.brand} {site.model} · Contact
            </p>
            <h1 className="mt-8 max-w-[14ch] font-display text-display-lg leading-[0.94] tracking-[-0.025em] text-balance">
              Write to us.
            </h1>
          </div>

          <div className="lg:col-span-5 lg:col-start-8 lg:self-end">
            <div className="border-hairline border-t pt-8">
              <p className="max-w-[46ch] text-lg leading-relaxed text-ash">
                Questions about the car, a specification you have built, or a viewing you
                have already requested — this reaches the same small team either way.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="Contact form"
        className="border-hairline mx-auto w-full max-w-[1440px] border-t px-6 py-14 md:px-10 lg:px-16"
      >
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <ContactForm />
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <div className="border-hairline border-t pt-6">
              <p className="label text-ash">Prefer to meet the car?</p>
              <p className="mt-4 max-w-[34ch] text-base leading-relaxed text-ash">
                A viewing is an hour with the car and one of the people who builds it.
              </p>
              <Link href="/book" className={buttonStyles("quiet", "mt-6")}>
                Book a viewing
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1440px] px-6 pb-24 md:px-10 lg:px-16">
        <p className="label border-hairline max-w-[58ch] border-t pt-6 leading-[1.9] text-ash/70">
          Demo build: messages are recorded locally on this server and written to its log
          rather than emailed. No data leaves the machine.
        </p>
      </section>
    </>
  );
}