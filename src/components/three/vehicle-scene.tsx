"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, type RefObject } from "react";
import * as THREE from "three";

import {
  BODY_SECTIONS,
  GREENHOUSE_SECTIONS,
  VEHICLE,
  WHEEL_POSITIONS,
  loftGeometry,
  sideBeltPoints,
  sideCutPoints,
  topCrossPoints,
  topLinePoints,
} from "@/lib/vehicle/geometry";

type Paint = { colour: string; metalness: number; roughness: number };

/**
 * With `frameloop="demand"` the canvas sizes itself after the first frame, which
 * used to leave the scene blank until the visitor interacted. This forces a
 * short burst of frames after mount so the first real paint always lands, then
 * reports readiness so the SVG profile can crossfade out.
 */
function DemandBootstrap({ onReady }: { onReady?: () => void }) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    let frame = 0;
    let remaining = 5;

    const tick = () => {
      invalidate();
      remaining -= 1;
      if (remaining > 0) {
        frame = requestAnimationFrame(tick);
      } else {
        onReady?.();
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [invalidate, onReady]);

  return null;
}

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
 * One wheel. The group is rotated so the cylinder axis (local Y) points along
 * world X; everything below is therefore described in the wheel's own frame:
 * local +X is world up, local -Y is outboard on the right-hand side.
 *
 * The tyre is a lathed tube, not a capped cylinder — a capped cylinder would put
 * a black disc across the wheel face and hide the rim behind it.
 */
function Wheel({
  x,
  z,
  side,
  finish,
}: {
  x: number;
  z: number;
  side: number;
  finish: { trim: string; roughness: number };
}) {
  const { wheelRadius: radius, wheelWidth: width } = VEHICLE;
  const half = width / 2;

  const tyreProfile = useMemo(
    () =>
      [
        [0.245, -half],
        [0.305, -half],
        [0.332, -half + 0.035],
        [radius, -half + 0.07],
        [radius, half - 0.07],
        [0.332, half - 0.035],
        [0.305, half],
        [0.245, half],
      ].map(([r, y]) => new THREE.Vector2(r, y)),
    [half, radius],
  );

  const spokes = useMemo(
    () => Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2),
    [],
  );

  const face = -side * (half - 0.012);
  const barrel = -side * (half - 0.07);

  return (
    <group position={[x, radius, z]} rotation={[0, 0, Math.PI / 2]}>
      {/* Tyre */}
      <mesh castShadow receiveShadow>
        <latheGeometry args={[tyreProfile, 56]} />
        <meshStandardMaterial color="#141312" roughness={0.95} metalness={0.03} />
      </mesh>

      {/* Rim barrel, open-ended so it does not cap the face */}
      <mesh position={[0, barrel, 0]}>
        <cylinderGeometry args={[0.245, 0.245, width * 0.72, 32, 1, true]} />
        <meshStandardMaterial
          color="#2f2c28"
          roughness={0.45}
          metalness={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Brake disc, visible through the spokes */}
      <mesh position={[0, -side * (half - 0.085), 0]}>
        <cylinderGeometry args={[0.21, 0.21, 0.018, 40, 1]} />
        <meshStandardMaterial color="#3b3833" roughness={0.5} metalness={0.85} />
      </mesh>

      {/* Rim lip */}
      <mesh position={[0, face, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.238, 0.017, 10, 56]} />
        <meshStandardMaterial
          color={finish.trim}
          metalness={1}
          roughness={finish.roughness}
        />
      </mesh>

      {/* Spokes */}
      {spokes.map((angle) => (
        <group key={angle} position={[0, face - side * 0.004, 0]} rotation={[0, angle, 0]}>
          <mesh position={[radius * 0.37, 0, 0]}>
            <boxGeometry args={[radius * 0.62, 0.02, 0.055]} />
            <meshStandardMaterial
              color={finish.trim}
              metalness={1}
              roughness={finish.roughness + 0.02}
            />
          </mesh>
        </group>
      ))}

      {/* Hub */}
      <mesh position={[0, face - side * 0.012, 0]}>
        <cylinderGeometry args={[0.045, 0.05, 0.05, 24, 1]} />
        <meshStandardMaterial
          color={finish.trim}
          metalness={1}
          roughness={finish.roughness + 0.05}
        />
      </mesh>

      {/* Caliper — copper is the only saturated colour on the car */}
      <mesh position={[0.15, -side * (half - 0.085), 0]}>
        <boxGeometry args={[0.09, 0.055, 0.15]} />
        <meshStandardMaterial color="#c2612f" metalness={0.55} roughness={0.45} />
      </mesh>
    </group>
  );
}

/** Dark disc set just inboard of the arch lip so the wheel never shows daylight. */
function WheelWell({ side, z }: { side: number; z: number }) {
  const { wheelRadius: radius } = VEHICLE;
  return (
    <mesh position={[side * 0.9, radius, z]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[radius * 1.07, radius * 1.07, 0.02, 40, 1]} />
      <meshStandardMaterial color="#070707" roughness={1} metalness={0} />
    </mesh>
  );
}

/**
 * A single panel gap: a thin dark tube laid along a line sampled from the body
 * skin. Inset a few millimetres so it reads as a shadowed gap, not a bead.
 */
function Shutline({ points, radius = 0.0045 }: { points: THREE.Vector3[]; radius?: number }) {
  const geometry = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.15),
        Math.max(10, points.length * 3),
        radius,
        4,
        false,
      ),
    [points, radius],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color="#0a0a0a" roughness={0.95} metalness={0.1} />
    </mesh>
  );
}

/** Door and bonnet shutlines on both sides, traced from the body loft. */
function Shutlines() {
  const lines = useMemo(() => {
    const out: THREE.Vector3[][] = [];

    for (const sign of [1, -1] as const) {
      out.push(sideCutPoints(BODY_SECTIONS, -0.95, 0.22, 0.85, sign));
      out.push(sideCutPoints(BODY_SECTIONS, 0.62, 0.22, 0.85, sign));
      out.push(sideBeltPoints(BODY_SECTIONS, -0.95, 0.62, 0.22, sign));
      out.push(sideBeltPoints(BODY_SECTIONS, -0.95, 0.62, 0.85, sign));
    }

    out.push(topLinePoints(BODY_SECTIONS, -0.62, -2.14, -1.0));
    out.push(topLinePoints(BODY_SECTIONS, 0.62, -2.14, -1.0));
    out.push(topCrossPoints(BODY_SECTIONS, -1.0, -0.62, 0.62));

    return out;
  }, []);

  return (
    <>
      {lines.map((points, index) =>
        points.length > 2 ? <Shutline key={index} points={points} /> : null,
      )}
    </>
  );
}

/** Door mirror: painted housing on a short stalk, dark glass facing the cabin. */
function Mirror({ side, paint }: { side: number; paint: Paint }) {
  return (
    <group position={[side * 0.985, 0.855, -0.72]}>
      <mesh position={[-side * 0.05, 0, 0.02]}>
        <boxGeometry args={[0.09, 0.028, 0.03]} />
        <meshStandardMaterial
          color={paint.colour}
          metalness={paint.metalness}
          roughness={paint.roughness}
        />
      </mesh>
      <mesh position={[side * 0.055, 0, 0]} castShadow>
        <boxGeometry args={[0.085, 0.072, 0.155]} />
        <meshPhysicalMaterial
          color={paint.colour}
          metalness={paint.metalness}
          roughness={paint.roughness}
          clearcoat={0.6}
          clearcoatRoughness={0.25}
        />
      </mesh>
      <mesh position={[side * 0.055, 0, 0.078]}>
        <planeGeometry args={[0.12, 0.055]} />
        <meshStandardMaterial color="#0b0f10" metalness={0.5} roughness={0.12} />
      </mesh>
    </group>
  );
}

function Vehicle({
  paint,
  wheelFinish,
}: {
  paint: Paint;
  wheelFinish: { trim: string; roughness: number };
}) {
  const body = useMemo(() => loftGeometry(BODY_SECTIONS), []);
  const glass = useMemo(() => loftGeometry(GREENHOUSE_SECTIONS), []);

  useEffect(
    () => () => {
      body.dispose();
      glass.dispose();
    },
    [body, glass],
  );

  return (
    <group>
      <mesh geometry={body} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={paint.colour}
          metalness={paint.metalness}
          roughness={paint.roughness}
          clearcoat={0.55}
          clearcoatRoughness={0.28}
          reflectivity={0.4}
          envMapIntensity={0.9}
        />
      </mesh>

      <mesh geometry={glass} castShadow>
        <meshPhysicalMaterial
          color="#090e0d"
          metalness={0.4}
          roughness={0.14}
          envMapIntensity={1.3}
          clearcoat={0.8}
          clearcoatRoughness={0.1}
        />
      </mesh>

      <Shutlines />

      {/* Front light blade, recessed into a dark band on the nose panel */}
      <mesh position={[0, 0.56, -2.312]}>
        <boxGeometry args={[1.12, 0.055, 0.016]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.8} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.56, -2.318]}>
        <boxGeometry args={[1.06, 0.018, 0.014]} />
        <meshStandardMaterial
          color="#fff8ea"
          emissive="#ffeed2"
          emissiveIntensity={3.2}
          toneMapped={false}
        />
      </mesh>

      {/* Rear light bar, recessed into the kamm panel */}
      <mesh position={[0, 0.66, 2.312]}>
        <boxGeometry args={[1.3, 0.05, 0.016]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.8} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.66, 2.318]}>
        <boxGeometry args={[1.24, 0.018, 0.014]} />
        <meshStandardMaterial
          color="#c8401f"
          emissive="#ff4a1c"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>

      {/* Lower intake, so the nose reads as two tiers rather than one slab */}
      <mesh position={[0, 0.40, -2.308]}>
        <boxGeometry args={[0.9, 0.05, 0.018]} />
        <meshStandardMaterial color="#0b0b0a" roughness={0.95} metalness={0.1} />
      </mesh>

      {/* Rear valance and diffuser */}
      <mesh position={[0, 0.235, 2.295]}>
        <boxGeometry args={[1.3, 0.13, 0.06]} />
        <meshStandardMaterial color="#0d0c0b" roughness={0.9} metalness={0.2} />
      </mesh>

      {/* Diffuser fins under the tail */}
      {[-0.45, -0.15, 0.15, 0.45].map((x) => (
        <mesh key={`fin-${x}`} position={[x, 0.15, 2.25]}>
          <boxGeometry args={[0.02, 0.14, 0.18]} />
          <meshStandardMaterial color="#0b0b0a" roughness={0.9} metalness={0.15} />
        </mesh>
      ))}

      {/* Dark chin under the nose, so the tall front face reads in two tiers */}
      <mesh position={[0, 0.245, -2.288]}>
        <boxGeometry args={[1.24, 0.115, 0.05]} />
        <meshStandardMaterial color="#0d0c0b" roughness={0.9} metalness={0.2} />
      </mesh>

      {/* Splitter blade — grounds the nose and stops the front reading as a wall */}
      <mesh position={[0, 0.195, -2.335]}>
        <boxGeometry args={[1.42, 0.028, 0.16]} />
        <meshStandardMaterial color="#0b0b0a" roughness={0.92} metalness={0.12} />
      </mesh>

      {/* Bumper corner intakes */}
      {[-0.55, 0.55].map((x) => (
        <mesh key={`intake-${x}`} position={[x, 0.44, -2.305]}>
          <boxGeometry args={[0.26, 0.15, 0.02]} />
          <meshStandardMaterial color="#080808" roughness={0.95} metalness={0.1} />
        </mesh>
      ))}

      <Mirror side={1} paint={paint} />
      <Mirror side={-1} paint={paint} />

      {WHEEL_POSITIONS.map((wheel) => (
        <WheelWell key={`well-${wheel.side}-${wheel.z}`} side={wheel.side} z={wheel.z} />
      ))}

      {WHEEL_POSITIONS.map((wheel) => (
        <Wheel
          key={`${wheel.x}-${wheel.z}`}
          x={wheel.x}
          z={wheel.z}
          side={wheel.side}
          finish={wheelFinish}
        />
      ))}
    </group>
  );
}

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
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [4.4, 1.35, -6.4], fov: 27, near: 0.1, far: 60 }}
      frameloop={reducedMotion ? "demand" : "always"}
    >
      <DemandBootstrap onReady={onReady} />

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

      <Environment resolution={256} frames={1}>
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
      </Environment>

      <Vehicle paint={paint} wheelFinish={finish} />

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
