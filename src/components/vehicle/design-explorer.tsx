"use client";

import { useRef, useState } from "react";

import { VehicleViewer } from "@/components/three/vehicle-viewer";
import { hotspots } from "@/lib/vehicle/hotspots";
import { cn } from "@/lib/cn";

/**
 * The design explorer: the car with numbered markers pinned to real points in
 * the body geometry, and the same six sections listed beside it.
 *
 * Markers are ordinary DOM buttons in an overlay that the scene positions each
 * frame — no portal, no per-marker React root. The list repeats them so the page
 * still works with a keyboard, a screen reader, or no WebGL at all.
 */
export function DesignExplorer() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState(hotspots[0].id);
  const active = hotspots.find((hotspot) => hotspot.id === activeId) ?? hotspots[0];

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-7">
        <div className="relative aspect-[4/3] w-full lg:aspect-[16/11]">
          <VehicleViewer
            markerAnchors={hotspots.map((hotspot) => hotspot.anchor)}
            markerTargetRef={overlayRef}
          />

          <div ref={overlayRef} className="pointer-events-none absolute inset-0">
            {hotspots.map((hotspot) => {
              const isActive = hotspot.id === activeId;

              return (
                <button
                  key={hotspot.id}
                  type="button"
                  onClick={() => setActiveId(hotspot.id)}
                  aria-label={`Show ${hotspot.title}`}
                  aria-pressed={isActive}
                  style={{ visibility: "hidden" }}
                  className={cn(
                    "label pointer-events-auto absolute top-0 left-0 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-[10px] transition-colors",
                    isActive
                      ? "border-copper-bright bg-copper text-basalt"
                      : "border-hairline-strong bg-basalt/85 text-ash hover:border-bone hover:text-bone",
                  )}
                >
                  {hotspot.index}
                </button>
              );
            })}
          </div>

          <p className="label pointer-events-none absolute inset-x-0 bottom-0 hidden text-center text-ash/60 md:block">
            Drag to rotate · select a marker
          </p>
        </div>
      </div>

      <div className="lg:col-span-5">
        <ul className="border-hairline border-t">
          {hotspots.map((hotspot) => {
            const isActive = hotspot.id === activeId;

            return (
              <li key={hotspot.id} className="border-hairline border-b">
                <button
                  type="button"
                  onClick={() => setActiveId(hotspot.id)}
                  aria-pressed={isActive}
                  className={cn(
                    "flex w-full items-baseline gap-5 px-1 py-4 text-left transition-colors",
                    isActive ? "text-bone" : "text-ash hover:text-bone",
                  )}
                >
                  <span className={cn("label", isActive && "text-copper-bright")}>
                    {hotspot.index}
                  </span>
                  <span className="label">{hotspot.title}</span>
                </button>

                {isActive && (
                  <div className="px-1 pb-6 pl-11">
                    <p className="label text-copper-bright">{hotspot.kicker}</p>
                    <p className="mt-3 max-w-[46ch] text-base leading-relaxed text-ash">
                      {hotspot.body}
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <p className="label mt-6 text-ash/60">
          {active.index} / {String(hotspots.length).padStart(2, "0")} · {active.title}
        </p>
      </div>
    </div>
  );
}
