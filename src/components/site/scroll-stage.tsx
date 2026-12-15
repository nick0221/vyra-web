"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { VehicleViewer } from "@/components/three/vehicle-viewer";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { narrative } from "@/lib/site";
import { DRIVE_SPEC_AT } from "@/lib/vehicle/drive";
import { details, headline } from "@/lib/vehicle/spec";

/** Progress at which each design chapter becomes current. */
const CHAPTER_AT = [0, 0.26, 0.5];

/** Progress at which each specification card becomes current. */
const SPEC_AT = [DRIVE_SPEC_AT, 0.83, 0.94];

/** Every beat of the drive, in order: the chapters, then the specification. */
const BEAT_AT = [...CHAPTER_AT, ...SPEC_AT];

/** Progress at which the display furniture has finished fading in. */
const CHROME_FADE = 0.12;

const chapterCount = narrative.length;

/** The left-to-right scrim that keeps copy legible where the car passes under it. */
const SCRIM_LEFT =
  "bg-[linear-gradient(90deg,rgba(11,10,9,0.94)_0%,rgba(11,10,9,0.82)_42%,rgba(11,10,9,0)_100%)]";
const SCRIM_RIGHT =
  "bg-[linear-gradient(270deg,rgba(11,10,9,0.9)_0%,rgba(11,10,9,0.72)_52%,rgba(11,10,9,0)_100%)]";

type Chapter = (typeof narrative)[number];
type Card = (typeof details)[number];

/** Stagger order inside a beat, handed to the CSS as a custom property. */
const at = (ms: number) => ({ "--beat-delay": `${ms}ms` }) as CSSProperties;

function ChapterCopy({ chapter }: { chapter: Chapter }) {
  return (
    <article>
      <span className="beat-line" style={at(0)}>
        <span className="label text-copper-bright">
          {chapter.index} · {chapter.kicker}
        </span>
      </span>

      <div className="beat-line mt-5" style={at(90)}>
        <h3 className="max-w-[22ch] font-display text-2xl leading-[1.06] tracking-[-0.015em] text-balance text-bone lg:text-4xl">
          {chapter.title}
        </h3>
      </div>

      <p
        className="beat-lift mt-5 max-w-[36ch] text-sm leading-relaxed text-ash lg:text-base"
        style={at(220)}
      >
        {chapter.body}
      </p>
    </article>
  );
}

function SpecCard({ card }: { card: Card }) {
  return (
    <article>
      <div className="beat-line" style={at(0)}>
        <div className="flex items-baseline gap-4">
          <span className="label text-copper-bright">{card.index}</span>
          <h3 className="font-display text-xl tracking-[-0.01em] text-bone">
            {card.title}
          </h3>
        </div>
      </div>

      <p
        className="beat-lift mt-3 max-w-[32ch] text-xs leading-relaxed text-ash"
        style={at(110)}
      >
        {card.blurb}
      </p>

      <dl className="mt-5">
        {card.rows.map((row, index) => (
          <div key={row.label} className="beat-line" style={at(200 + index * 70)}>
            <div className="border-hairline flex items-baseline justify-between gap-6 border-t py-2">
              <dt className="label text-ash">{row.label}</dt>
              <dd className="spec-figure text-xs text-bone">{row.value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </article>
  );
}

/**
 * The home hero: a scroll-driven 3D drive with the story told over it.
 *
 * A tall track pins a full-viewport stage. Scrolling sweeps the camera round the
 * car, walks its paint through the catalogue, and advances a beat — and the beats
 * are the whole pitch: three design chapters, then the specification. The car is
 * aimed right of frame while the chapters talk and left of frame while the
 * specification does, so the copy always has a clear column of its own (see
 * `FRAMING_SHIFT` in the scene). The handover point is shared with the scene
 * (`DRIVE_SPEC_AT`), so the panel and the camera turn together.
 *
 * Progress is written to a ref the scene reads inside `useFrame`, so scrolling
 * never causes a React render; only the beat index is state, and it changes five
 * times. Each beat assembles — lines rise out of a mask, supporting copy lifts
 * out of a blur (see `.beat` in `globals.css`) — once the car has pinned, so the
 * car is the opening and the words are the reveal. No scroll-jacking.
 *
 * Under reduced motion the track collapses, nothing is faded in by script, and
 * the whole story renders as a plain stacked column under the still car.
 */
export function ScrollStage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const track = trackRef.current;
    if (!track) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = track.getBoundingClientRect();
      const span = rect.height - window.innerHeight;
      const progress = span <= 0 ? 0 : Math.min(1, Math.max(0, -rect.top / span));

      progressRef.current = progress;
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
      if (chromeRef.current) {
        chromeRef.current.style.opacity = String(
          Math.min(1, progress / CHROME_FADE),
        );
      }

      let next = 0;
      for (let i = BEAT_AT.length - 1; i >= 0; i -= 1) {
        if (progress >= BEAT_AT[i]) {
          next = i;
          break;
        }
      }

      setBeat((previous) => (previous === next ? previous : next));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const chapter = beat < chapterCount ? beat : -1;
  const spec = beat >= chapterCount ? beat - chapterCount : -1;

  return (
    <section
      ref={trackRef}
      aria-labelledby="drive-heading"
      className="relative -mt-[36vh] h-[380vh] motion-reduce:mt-0 motion-reduce:h-auto"
    >
      <h2 id="drive-heading" className="sr-only">
        Walk around the VELA
      </h2>

      <div className="sticky top-0 h-screen overflow-hidden motion-reduce:static motion-reduce:h-auto">
        <div className="absolute inset-0 motion-reduce:relative motion-reduce:h-[62vh]">
          <VehicleViewer driveProgress={progressRef} />
        </div>

        <div
          ref={chromeRef}
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        >
          {/* Scrims follow the copy: left while the chapters talk, right while
              the specification does, so the car never sits under body text. */}
          <div
            aria-hidden="true"
            className={cn(
              "absolute inset-y-0 left-0 w-full max-w-[52rem] transition-opacity duration-700 motion-reduce:hidden",
              SCRIM_LEFT,
              chapter >= 0 ? "opacity-100" : "opacity-0",
            )}
          />
          <div
            aria-hidden="true"
            className={cn(
              "absolute inset-y-0 right-0 w-full max-w-[44rem] transition-opacity duration-700 motion-reduce:hidden",
              SCRIM_RIGHT,
              spec >= 0 ? "opacity-100" : "opacity-0",
            )}
          />

          <div className="absolute inset-y-0 left-0 flex max-w-[36rem] items-center px-6 motion-reduce:hidden md:px-10 lg:px-16">
            <div className="grid">
              {narrative.map((item, index) => (
                <div
                  key={item.index}
                  data-active={index === chapter}
                  aria-hidden={index !== chapter}
                  className="beat col-start-1 row-start-1"
                >
                  <ChapterCopy chapter={item} />
                </div>
              ))}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[16rem] bg-[linear-gradient(0deg,rgba(11,10,9,0.95)_0%,rgba(11,10,9,0.78)_48%,rgba(11,10,9,0)_100%)] motion-reduce:hidden"
          />

          <div className="absolute top-0 right-0 bottom-[15rem] flex max-w-[28rem] items-center px-6 motion-reduce:hidden md:px-10 lg:px-16">
            <div className="grid w-full">
              {details.map((card, index) => (
                <div
                  key={card.index}
                  data-active={index === spec}
                  aria-hidden={index !== spec}
                  className="beat col-start-1 row-start-1"
                >
                  <SpecCard card={card} />
                </div>
              ))}
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 motion-reduce:static motion-reduce:mt-8">
            <div className="mx-auto w-full max-w-[1440px] px-6 pb-6 md:px-10 lg:px-16">
              <div aria-hidden="true" className="h-px w-full bg-hairline">
                <div ref={barRef} className="h-px origin-left scale-x-0 bg-copper" />
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-x-8 gap-y-8 md:grid-cols-4">
                {headline.map((figure) => (
                  <div key={figure.label}>
                    <dt className="label text-ash">{figure.label}</dt>
                    <dd className="spec-figure mt-2 flex items-baseline gap-1 text-2xl text-bone">
                      {figure.value}
                      <span className="label text-ash">{figure.unit}</span>
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="border-hairline mt-6 flex flex-wrap items-center justify-between gap-6 border-t pt-6">
                <p className="label hidden text-ash/70 md:block motion-reduce:hidden">
                  Scroll to explore
                </p>

                <div className="pointer-events-auto flex flex-wrap gap-3">
                  <Link href="/configure" className={buttonStyles("primary")}>
                    Build your VELA
                  </Link>
                  <Link href="/book" className={buttonStyles("quiet")}>
                    Book a viewing
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto hidden w-full max-w-[1440px] px-6 pb-8 motion-reduce:block md:px-10 lg:px-16">
        <p className="label text-ash">Design intent</p>
        <div className="mt-8 flex flex-col gap-12">
          {narrative.map((item) => (
            <ChapterCopy key={item.index} chapter={item} />
          ))}
        </div>

        <p className="label mt-16 text-ash">Specification</p>
        <div className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-3">
          {details.map((card) => (
            <SpecCard key={card.index} card={card} />
          ))}
        </div>
      </div>
    </section>
  );
}
