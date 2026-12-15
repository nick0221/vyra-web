import type { Metadata } from "next";

import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Legal",
  description:
    "Privacy, terms of use and cookies for the VYRA website. This is a demo build; the company and the car are fictional.",
};

export default function LegalPage() {
  return (
    <>
      <section className="mx-auto w-full max-w-[1440px] px-6 pt-28 pb-12 md:px-10 lg:px-16 lg:pt-32">
        <p className="label text-ash">
          {site.brand} · Legal
        </p>
        <h1 className="mt-8 max-w-[18ch] font-display text-display-lg leading-[0.94] tracking-[-0.025em] text-balance">
          The plain version.
        </h1>
        <p className="label mt-8 text-ash/60">Updated 15 December 2026</p>
      </section>

      <div className="mx-auto w-full max-w-[1440px] px-6 pb-24 md:px-10 lg:px-16">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <nav aria-label="On this page" className="lg:col-span-3">
            <ul className="border-hairline border-t">
              {[
                ["Fiction", "#fiction"],
                ["Privacy", "#privacy"],
                ["Cookies & analytics", "#cookies"],
                ["Terms", "#terms"],
              ].map(([label, href]) => (
                <li key={href} className="border-hairline border-b">
                  <a href={href} className="label block py-3 text-ash hover:text-bone">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-14 lg:col-span-8 lg:col-start-5">
            <section id="fiction" className="border-hairline scroll-mt-28 border-t pt-6">
              <h2 className="font-display text-2xl tracking-[-0.01em]">Fiction</h2>
              <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-ash">
                {site.brandLegal} does not exist. The car, the company, the showrooms, the
                prices and the performance figures on this site are invented for a design
                and engineering demo. Nothing here is an offer, a quotation, or a
                statement of a real product.
              </p>
            </section>

            <section id="privacy" className="border-hairline scroll-mt-28 border-t pt-6">
              <h2 className="font-display text-2xl tracking-[-0.01em]">Privacy</h2>
              <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-ash">
                This demo runs on one machine. When you submit a viewing request or a
                contact message, the details you type are written to a file on that
                machine so the flow can be reviewed. They are not sent anywhere else, not
                emailed, not shared, and not sold.
              </p>
              <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-ash">
                A production build would add a database, a transactional email provider and
                a retention policy. None of those are connected here, and the on-screen
                copy says so where it matters.
              </p>
            </section>

            <section id="cookies" className="border-hairline scroll-mt-28 border-t pt-6">
              <h2 className="font-display text-2xl tracking-[-0.01em]">
                Cookies &amp; analytics
              </h2>
              <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-ash">
                No cookies. No third-party scripts. Analytics are counted by this site
                itself: the page path is recorded on the server, without an IP address, a
                user id, or anything that follows you between sites. Browsers that send
                Do Not Track are not counted at all.
              </p>
            </section>

            <section id="terms" className="border-hairline scroll-mt-28 border-t pt-6">
              <h2 className="font-display text-2xl tracking-[-0.01em]">Terms</h2>
              <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-ash">
                The 3D model, the design copy and the specification tool are provided as-is
                for demonstration. Prices are indicative, exclude taxes and delivery, and
                can change. Nothing on this site creates a contract.
              </p>
              <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-ash">
                Building a specification is free and creates no obligation. Requesting a
                viewing creates no booking until it is confirmed by a person.
              </p>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}