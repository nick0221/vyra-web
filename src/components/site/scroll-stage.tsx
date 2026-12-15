"use client";

import { useEffect, useRef, useState } from "react";

import { VehicleViewer } from "@/components/three/vehicle-viewer";

const stages = [
  { index: "01", label: "Front" },
  { index: "02", label: "Profile" },
  { index: "03", label: "Rear" },
] as const;

/** Where each stage becomes current, as a fraction of the drive's progress. */
const stageBreaks = [0.3, 0.7];

/**
 * The home hero as a scroll-driven 3D drive.
 *
 * A tall track pins a full-viewport stage; scrolling through the track moves the
 * camera round the car. Progress is written to a ref that the scene reads inside
 * `useFrame`, so scrolling never causes a React render. No scroll-jacking — the
 * page moves at the visitor's speed and the camera keeps pace.
 *
 * Under reduced motion the track collapses to a normal block, the progress bar is
 * hidden, and the scene keeps its static three-quarter view.
 */
export function ScrollStage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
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

  return (
    <section
      ref={trackRef}
      aria-labelledby="drive-heading"
      className="relative -mt-[36vh] h-[240vh] motion-reduce:mt-0 motion-reduce:h-auto"
    >
      <h2 id="drive-heading" className="sr-only">
        Walk around the VELA
      </h2>

      <div className="sticky top-0 h-screen motion-reduce:static motion-reduce:h-auto">
        <div className="absolute inset-0 motion-reduce:relative motion-reduce:h-[62vh]">
          <VehicleViewer driveProgress={progressRef} />
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 motion-reduce:static motion-reduce:mt-6">
          <div className="mx-auto w-full max-w-[1440px] px-6 pb-10 md:px-10 lg:px-16">
            <div className="flex items-end justify-between gap-6">
              <ul className="flex gap-6" aria-hidden="true">
                {stages.map((item, index) => (
                  <li
                    key={item.index}
                    className={
                      index === stage
                        ? "label text-copper-bright"
                        : "label text-ash/50 transition-colors"
                    }
                  >
                    {item.index} {item.label}
                  </li>
                ))}
              </ul>

              <p className="label hidden text-ash/60 md:block motion-reduce:hidden">
                Scroll to explore
              </p>
            </div>

            <div
              aria-hidden="true"
              className="mt-4 h-px w-full bg-hairline motion-reduce:hidden"
            >
              <div ref={barRef} className="h-px origin-left scale-x-0 bg-copper" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
