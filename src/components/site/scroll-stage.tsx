"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { VehicleViewer } from "@/components/three/vehicle-viewer";
import { buttonStyles } from "@/components/ui/button";
import { headline } from "@/lib/vehicle/spec";

const stages = [
  { index: "01", label: "Front" },
  { index: "02", label: "Profile" },
  { index: "03", label: "Rear" },
] as const;

/** Where each stage becomes current, as a fraction of the drive's progress. */
const stageBreaks = [0.3, 0.7];

/** Progress at which the display furniture has finished fading in. */
const CHROME_FADE = 0.12;

/**
 * The home hero: a scroll-driven 3D drive with the car's figures pinned beneath it.
 *
 * A tall track pins a full-viewport stage; scrolling through the track sweeps the
 * camera round the car. Progress is written to a ref that the scene reads inside
 * `useFrame`, so the scroll never causes a React render.
 *
 * The strip, the stage badge and the buttons are held back until the car has
 * pinned, so the first thing on screen is the car alone — the specification is
 * the reveal, not the opening. No scroll-jacking; the page keeps moving at the
 * visitor's speed.
 *
 * Under reduced motion the track collapses to a normal block, nothing is faded
 * in by script, and the scene keeps its static three-quarter view.
 */
export function ScrollStage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [stage, setStage] = useState(0);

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

      const next = progress < stageBreaks[0] ? 0 : progress < stageBreaks[1] ? 1 : 2;
      setStage((previous) => (previous === next ? previous : next));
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

  const current = stages[stage];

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
          aria-hidden="true"
          className="studio-grid pointer-events-none absolute inset-0 motion-reduce:hidden"
        />

        <div
          ref={chromeRef}
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        >
          <div className="mx-auto flex w-full max-w-[1440px] justify-end px-6 pt-24 md:px-10 lg:px-16">
            <p className="flex items-baseline gap-3">
              <span className="label text-copper-bright">{current.index}</span>
              <span className="font-display text-xl tracking-[-0.01em] text-bone">
                {current.label}
              </span>
            </p>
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
    </section>
  );
}
