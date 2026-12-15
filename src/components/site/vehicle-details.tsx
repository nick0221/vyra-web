import { Reveal } from "@/components/motion/reveal";
import { details } from "@/lib/vehicle/spec";

/**
 * The specification, as three hairline cards. Numbers are monospaced and
 * tabular so the values line up down each card instead of wobbling.
 */
export function VehicleDetails() {
  return (
    <section
      aria-labelledby="details-heading"
      className="border-hairline mx-auto w-full max-w-[1440px] border-t px-6 py-20 md:px-10 lg:px-16 lg:py-28"
    >
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="label text-ash">Specification</p>
          <h2
            id="details-heading"
            className="mt-6 max-w-[20ch] font-display text-display-md leading-[1.05] tracking-[-0.015em] text-balance"
          >
            Every number, in one place.
          </h2>
        </div>

        <p className="max-w-[44ch] text-base leading-relaxed text-ash lg:col-span-5 lg:justify-self-end">
          Pre-production targets. Body dimensions are fixed; the rest are held
          deliberately conservative until the first cars are signed off.
        </p>
      </div>

      <div className="mt-16 grid gap-x-8 gap-y-14 md:grid-cols-3">
        {details.map((card) => (
          <Reveal key={card.index}>
            <article className="border-hairline h-full border-t pt-6">
              <div className="flex items-baseline gap-4">
                <span className="label text-copper-bright">{card.index}</span>
                <h3 className="font-display text-2xl tracking-[-0.01em]">
                  {card.title}
                </h3>
              </div>

              <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-ash">
                {card.blurb}
              </p>

              <dl className="mt-8">
                {card.rows.map((row) => (
                  <div
                    key={row.label}
                    className="border-hairline flex items-baseline justify-between gap-6 border-t py-3"
                  >
                    <dt className="label text-ash">{row.label}</dt>
                    <dd className="spec-figure text-sm text-bone">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
