"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Suspense, useMemo, type RefObject } from "react";
import * as THREE from "three";

import { VehicleModel } from "@/components/three/vehicle-model";

type Paint = { colour: string; metalness: number; roughness: number };

export const PAINTS: Record<string, Paint> = {
  aerolite: { colour: "#d3cab7", metalness: 0.3, roughness: 0.46 },
  basalt: { colour: "#38383c", metalness: 0.62, roughness: 0.42 },
  copper: { colour: "#8f4523", metalness: 0.58, roughness: 0.46 },
  verdant: { colour: "#26352e", metalness: 0.6, roughness: 0.42 },
  sand: { colour: "#b09d83", metalness: 0.34, roughness: 0.5 },
};

/**
 * Wheel finishes. Keys match `groups.wheels` ids in `src/lib/catalog.ts`; these
 * are the render-only values behind each commercial option.
 */
export const WHEEL_FINISHES: Record<string, { trim: string; roughness: number }> = {
  satin: { trim: "#d5d1c7", roughness: 0.26 },
  polished: { trim: "#f4f1ea", roughness: 0.07 },
};

/**
 * Projects world-space anchors into screen pixels and writes the result straight
 * onto the overlay's DOM children. No React state and no portal per marker, so
 * orbiting the camera does not trigger a single re-render.
 */
function MarkerProjector({
  anchors,
  targetRef,
}: {
  anchors: [number, number, number][];
  targetRef: RefObject<HTMLDivElement | null>;
}) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const point = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const host = targetRef.current;
    if (!host) return;

    for (let index = 0; index < anchors.length; index += 1) {
      const element = host.children[index] as HTMLElement | undefined;
      if (!element) continue;

      const [x, y, z] = anchors[index];
      point.set(x, y, z).project(camera);

      element.style.visibility = point.z > 1 ? "hidden" : "visible";
      element.style.transform = `translate3d(${((point.x * 0.5 + 0.5) * size.width).toFixed(1)}px, ${(
        (-point.y * 0.5 + 0.5) *
        size.height
      ).toFixed(1)}px, 0)`;
    }
  });

  return null;
}

export default function VehicleScene({
  paintName = "aerolite",
  wheelFinish = "satin",
  reducedMotion = false,
  onReady,
  markerAnchors,
  markerTargetRef,
}: {
  paintName?: string;
  wheelFinish?: string;
  reducedMotion?: boolean;
  onReady?: () => void;
  /** World-space points to project into the DOM overlay each frame. */
  markerAnchors?: [number, number, number][];
  /** Overlay whose direct children, in order, receive those projections. */
  markerTargetRef?: RefObject<HTMLDivElement | null>;
}) {
  const paint = PAINTS[paintName] ?? PAINTS.aerolite;
  const finish = WHEEL_FINISHES[wheelFinish] ?? WHEEL_FINISHES.satin;

  return (
    <Canvas
      shadows
      dpr={[1, 1.8]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMappingExposure: 0.95,
      }}
      camera={{ position: [4.4, 1.35, -6.4], fov: 27, near: 0.1, far: 60 }}
      frameloop={reducedMotion ? "demand" : "always"}
    >
      <ambientLight intensity={0.22} />
      <directionalLight
        position={[5, 6.5, -4]}
        intensity={1.7}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-camera-far={18}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-5, 3, 5]} intensity={0.75} color="#e4936a" />
      <directionalLight position={[-6, 1.5, -2]} intensity={0.5} color="#d6dde4" />

      {/*
        Studio rig built from light boxes rather than an HDRI file, so there is no
        network fetch and no licensed environment asset. The long thin strips are
        the point: they draw a continuous highlight down each flank, which is what
        makes paint read as paint instead of as a smooth gradient.
      */}
      <Environment resolution={512} frames={1}>
        <Lightformer
          intensity={2.1}
          rotation-x={Math.PI / 2}
          position={[0, 6, 0]}
          scale={[12, 12, 1]}
          color="#fff6ec"
        />
        <Lightformer
          intensity={1.3}
          rotation-y={Math.PI / 2}
          position={[-6, 2.6, -1]}
          scale={[1, 8, 6]}
          color="#dfe6ec"
        />
        <Lightformer
          intensity={0.95}
          rotation-y={-Math.PI / 2}
          position={[6, 2.4, 1]}
          scale={[1, 8, 6]}
          color="#f2dccb"
        />
        <Lightformer
          intensity={1.7}
          rotation-x={Math.PI / 2}
          position={[0, 0.6, 6]}
          scale={[10, 0.12, 1]}
          color="#fff2e0"
        />
        <Lightformer
          intensity={1.2}
          rotation-y={Math.PI / 2}
          position={[-6, 3, 4]}
          scale={[1, 10, 0.4]}
          color="#eef3f7"
        />
        <Lightformer
          intensity={1.0}
          rotation-y={-Math.PI / 2}
          position={[6, 3, -4]}
          scale={[1, 10, 0.4]}
          color="#f4e2d4"
        />
        <Lightformer
          intensity={0.35}
          rotation-x={-Math.PI / 2}
          position={[0, -1, 0]}
          scale={[14, 14, 1]}
          color="#2a2724"
        />
      </Environment>

      <Suspense fallback={null}>
        <VehicleModel paint={paint} wheelFinish={finish} onReady={onReady} />
      </Suspense>

      <ContactShadows
        position={[0, 0.002, 0]}
        scale={10}
        far={2.2}
        blur={2.4}
        opacity={0.72}
        resolution={512}
        frames={1}
        color="#000000"
      />

      <OrbitControls
        makeDefault
        target={[0, 0.62, 0]}
        enablePan={false}
        enableZoom
        minDistance={4.4}
        maxDistance={9}
        minPolarAngle={Math.PI * 0.24}
        maxPolarAngle={Math.PI * 0.48}
        enableDamping={!reducedMotion}
        dampingFactor={0.07}
        autoRotate={false}
      />

      {markerAnchors && markerTargetRef && (
        <MarkerProjector anchors={markerAnchors} targetRef={markerTargetRef} />
      )}
    </Canvas>
  );
}
