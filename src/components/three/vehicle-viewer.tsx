"use client";

import dynamic from "next/dynamic";
import { useState, useSyncExternalStore, type RefObject } from "react";

import { cn } from "@/lib/cn";
import { VehicleLoading } from "@/components/vehicle/vehicle-loading";
import { VehicleSilhouette } from "@/components/vehicle/vehicle-silhouette";

const VehicleScene = dynamic(() => import("@/components/three/vehicle-scene"), {
  ssr: false,
});

type Status = "pending" | "supported" | "unsupported";

/** Probing WebGL means creating a context, so the answer is cached per session. */
let webglSupport: boolean | null = null;

function detectWebGL(): boolean {
  if (webglSupport !== null) return webglSupport;

  try {
    const canvas = document.createElement("canvas");
    const context =
      canvas.getContext("webgl2") ??
      canvas.getContext("webgl") ??
      canvas.getContext("experimental-webgl");
    webglSupport = Boolean(context);
  } catch {
    webglSupport = false;
  }

  return webglSupport;
}

const noopSubscribe = () => () => {};

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * Progressive 3D viewer.
 *
 * - Server render and first paint show the styled loading lockup, so there is
 *   never an empty box and never a line drawing standing in for the car.
 * - WebGL support is probed on the client; if it is missing the SVG profile takes
 *   over permanently, labelled as such.
 * - The canvas fades in over the loader once the first frame is ready.
 * - Reduced motion keeps the model interactive but stops the renderer from
 *   running a continuous frame loop.
 */
export function VehicleViewer({
  className,
  paintName,
  wheelFinish,
  markerAnchors,
  markerTargetRef,
  driveProgress,
}: {
  className?: string;
  /** Paint and wheel ids from `src/lib/catalog.ts`. */
  paintName?: string;
  wheelFinish?: string;
  /** World-space anchors projected onto the overlay by the scene each frame. */
  markerAnchors?: [number, number, number][];
  markerTargetRef?: RefObject<HTMLDivElement | null>;
  /** Scroll progress (0→1) that drives the camera instead of OrbitControls. */
  driveProgress?: { current: number };
}) {
  const status = useSyncExternalStore<Status>(
    noopSubscribe,
    () => (detectWebGL() ? "supported" : "unsupported"),
    () => "pending",
  );
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
  const [hasFrame, setHasFrame] = useState(false);

  return (
    <div
      className={cn("relative isolate h-full w-full", className)}
      role="img"
      aria-label={
        driveProgress
          ? "VYRA VELA, a low-slung electric grand tourer. Scroll to move around the car."
          : "VYRA VELA, a low-slung electric grand tourer shown in three-quarter view. Drag to rotate the model."
      }
    >
      {status !== "unsupported" && (
        <VehicleLoading className={hasFrame ? "opacity-0" : "opacity-100"} />
      )}

      {status === "unsupported" && (
        <VehicleSilhouette className="absolute inset-0 h-full w-full text-bone" />
      )}

      {status === "supported" && (
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 transition-opacity duration-700",
            hasFrame ? "opacity-100" : "opacity-0",
          )}
        >
          <VehicleScene
            paintName={paintName}
            wheelFinish={wheelFinish}
            reducedMotion={reducedMotion}
            onReady={() => setHasFrame(true)}
            markerAnchors={markerAnchors}
            markerTargetRef={markerTargetRef}
            driveProgress={driveProgress}
          />
        </div>
      )}

      {status === "unsupported" && (
        <p className="label absolute inset-x-0 bottom-0 text-center text-ash/70">
          Static profile · 3D unavailable on this device
        </p>
      )}
    </div>
  );
}
