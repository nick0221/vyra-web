"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { VehicleViewer } from "@/components/three/vehicle-viewer";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { narrative } from "@/lib/site";
import { headline } from "@/lib/vehicle/spec";

/** Where each chapter becomes current, as a fraction of the drive's progress. */
const chapterBreaks = [0.3, 0.7];

/** Progress at which the display furniture has finished fading in. */
const CHROME_FADE = 0.12;

type Chapter = (typeof narrative)[number];

function ChapterCopy({ chapter }: { chapter: Chapter }) {
  return (
    <article>
      <p className="label text-copper-bright">
        {chapter.index} · {chapter.kicker}
      </p>
      <h3 className="mt-5 max-w-[22ch] font-display text-2xl leading-[1.06] tracking-[-0.015em] text-balance text-bone lg:text-4xl">
        {chapter.title}
      </h3>
      <p className="mt-5 max-w-[36ch] text-sm leading-relaxed text-ash lg:text-base">
        {chapter.body}
      </p>
    </article>
  );
}

/**
 * The home hero: a scroll-driven 3D drive with the chapters spoken over it.
 *
 * A tall track pins a full-viewport stage. Scrolling sweeps the camera round the
 * car, walks its paint through the catalogue, and advances the chapter — three
 * chapters, three camera stops, one gesture. Progress is written to a ref the
 * scene reads inside `useFrame`, so the scroll never causes a React render; only
 * the chapter index is state, and it changes twice.
 *
 * The chapters sit in a column on the left and the car is aimed off-centre to
 * clear it (see `FRAMING_SHIFT` in the scene). The furniture fades in once the
 * car has pinned, so the car is the opening and the words are the reveal. No
 * scroll-jacking.
 *
 * Under reduced motion the track collapses, nothing is faded in by script, and
 * the chapters render as a plain stacked column under the still car.
 */
export function ScrollStage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [chapter, setChapter] = useState(0);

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

      const next =
        progress < chapterBreaks[0] ? 0 : progress < chapterBreaks[1] ? 1 : 2;
      setChapter((previous) => (previous === next ? previous : next));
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

  return (
    <section
      ref={trackRef}
      aria-labelledby="drive-heading"
      className="relative -mt-[36vh] h-[240vh] motion-reduce:mt-0 motion-reduce:h-auto"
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
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-full max-w-[52rem] bg-[linear-gradient(90deg,rgba(11,10,9,0.94)_0%,rgba(11,10,9,0.82)_42%,rgba(11,10,9,0)_100%)] motion-reduce:hidden"
          />

          <div className="absolute inset-y-0 left-0 flex max-w-[36rem] items-center px-6 motion-reduce:hidden md:px-10 lg:px-16">
            <div className="grid">
              {narrative.map((item, index) => (
                <div
                  key={item.index}
                  aria-hidden={index !== chapter}
                  className={cn(
                    "col-start-1 row-start-1 transition-[opacity,transform] duration-700 ease-out",
                    index === chapter
                      ? "translate-y-0 opacity-100"
                      : "pointer-events-none translate-y-2 opacity-0",
                  )}
                >
                  <ChapterCopy chapter={item} />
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
        <div className="flex flex-col gap-12">
          {narrative.map((item) => (
            <ChapterCopy key={item.index} chapter={item} />
          ))}
        </div>
      </div>
    </section>
  );
}