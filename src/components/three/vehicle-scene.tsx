"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Suspense, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";

import { VehicleModel } from "@/components/three/vehicle-model";

type Paint = { colour: string; metalness: number; roughness: number };

type Vec3 = readonly [number, number, number];

/**
 * Camera keyframes for the home-page drive. Progress 0→1 sweeps round the car
 * from a front three-quarter, down the flank, to a high rear view. Positions are
 * metres in the same space the model is normalised into.
 */
const DRIVE_KEYS: { t: number; pos: Vec3; look: Vec3 }[] = [
  { t: 0.0, pos: [5.0, 1.4, -7.4], look: [0, 0.42, 0] },
  { t: 0.5, pos: [9.2, 1.2, -0.2], look: [0, 0.4, 0] },
  { t: 1.0, pos: [5.0, 1.9, 6.8], look: [0, 0.46, 0] },
];

const smoothstep = (x: number) => x * x * (3 - 2 * x);

/** Widest the car gets on screen (the profile view) plus a margin, in metres. */
const HALF_WIDTH = 2.55;

const WORLD_UP = new THREE.Vector3(0, 1, 0);

/** Distance the keyframes are authored at. The fit only ever pulls further out. */
const NOMINAL_DISTANCE = 9;

/**
 * How far the framed car has to be pulled back for this viewport.
 *
 * The keyframes are authored for a wide window. Horizontal field of view shrinks
 * with the aspect ratio, so in portrait the profile view would be cropped to a
 * fragment. Scaling the orbit radius keeps the whole car in frame and leaves the
 * desktop framing exactly as authored, because the factor never drops below 1.
 */
function fitPull(camera: THREE.Camera, width: number, height: number): number {
  const fov = ((camera as THREE.PerspectiveCamera).fov ?? 27) * THREE.MathUtils.DEG2RAD;
  const aspect = height > 0 ? width / height : 1.6;
  const fit = HALF_WIDTH / (Math.tan(fov / 2) * Math.max(aspect, 0.35));

  return THREE.MathUtils.clamp(fit / NOMINAL_DISTANCE, 1, 3);
}

function sampleDrive(t: number, outPos: THREE.Vector3, outLook: THREE.Vector3) {
  let i = 0;
  while (i < DRIVE_KEYS.length - 2 && t > DRIVE_KEYS[i + 1].t) i += 1;

  const a = DRIVE_KEYS[i];
  const b = DRIVE_KEYS[i + 1];
  const f = smoothstep(THREE.MathUtils.clamp((t - a.t) / (b.t - a.t || 1), 0, 1));

  outPos.set(
    a.pos[0] + (b.pos[0] - a.pos[0]) * f,
    a.pos[1] + (b.pos[1] - a.pos[1]) * f,
    a.pos[2] + (b.pos[2] - a.pos[2]) * f,
  );
  outLook.set(
    a.look[0] + (b.look[0] - a.look[0]) * f,
    a.look[1] + (b.look[1] - a.look[1]) * f,
    a.look[2] + (b.look[2] - a.look[2]) * f,
  );
}

/**
 * Scroll-driven camera. Reads progress from a ref each frame (never React state,
 * so scrolling costs no renders) and eases the camera toward the sampled pose.
 */
function CameraDrive({ progress }: { progress: { current: number } }) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const controls = useThree((state) => state.controls) as { target: THREE.Vector3 } | null;

  const pull = useMemo(
    () => fitPull(camera, size.width, size.height),
    [camera, size.width, size.height],
  );
  const pos = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const focus = useMemo(() => new THREE.Vector3(), []);
  const forward = useMemo(() => new THREE.Vector3(), []);
  const right = useMemo(() => new THREE.Vector3(), []);
  const aim = useMemo(() => new THREE.Vector3(), []);
  const seeded = useRef(false);

  useFrame(() => {
    const t = THREE.MathUtils.clamp(progress.current ?? 0, 0, 1);
    sampleDrive(t, pos, look);
    pos.multiplyScalar(pull);

    if (!seeded.current) {
      focus.copy(look);
      camera.position.copy(pos);
      seeded.current = true;
    }

    camera.position.lerp(pos, 0.12);
    focus.lerp(look, 0.12);

    // Aim slightly to one side of the car so it sits off centre and the chapter
    // column stays clear. Derived from the current view direction, not from the
    // camera orientation, so the offset cannot feed back into itself.
    forward.copy(focus).sub(camera.position).normalize();
    right.crossVectors(forward, WORLD_UP).normalize();
    const shift =
      FRAMING_SHIFT * smoothstep(THREE.MathUtils.clamp(t / FRAMING_RAMP, 0, 1));
    aim.copy(focus).addScaledVector(right, -shift);

    camera.lookAt(aim);
    if (controls?.target) controls.target.copy(aim);
  });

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
 * The paints the home drive walks the shell through, front to rear. The model
 * lerps between neighbours, so the finish changes continuously rather than
 * jumping at a chapter break. Order is the only thing to change to retune it.
 * Deliberately ends on copper: the darkest finishes read as a void against the
 * dark deck, so the closing frame wants a warm one.
 */
const PAINT_DRIVE = [PAINTS.aerolite, PAINTS.sand, PAINTS.copper];

/**
 * How far the aim is pushed off the car, in metres, once the opening copy has
 * gone. Aiming to one side of the car moves the car to the other side of the
 * frame, which clears a column for the chapters without resizing the canvas.
 */
const FRAMING_SHIFT = 1.4;

/** Progress at which the framing shift has fully taken effect. */
const FRAMING_RAMP = 0.22;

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

/** Radius of the turntable, sized to the car's footprint with a little margin. */
const PLATFORM_RADIUS = 2.7;

/** Thickness of the turntable, so it reads as a slab rather than a decal. */
const PLATFORM_DEPTH = 0.16;

/**
 * A show light: a slim mast standing on the turntable with a lamp head aimed at
 * the car. The head carries a real spot light, so it genuinely pools light on the
 * body and the deck, plus an emissive lens so the fixture reads as switched on.
 */
function PlatformLight() {
  const mast = 1.35;
  const x = -1.5;
  const z = 2.1;

  const target = useMemo(() => new THREE.Object3D(), []);
  const aim = useMemo(
    () =>
      new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, -1),
        new THREE.Vector3(0, 0.55, 0)
          .sub(new THREE.Vector3(x, mast, z))
          .normalize(),
      ),
    [x, z],
  );

  return (
    <group>
      <mesh position={[x, 0.025, z]}>
        <cylinderGeometry args={[0.19, 0.23, 0.05, 24]} />
        <meshStandardMaterial color="#2a2724" roughness={0.55} metalness={0.55} />
      </mesh>

      <mesh position={[x, 0.052, z]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.155, 0.19, 32]} />
        <meshBasicMaterial color="#c2612f" transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>

      <mesh position={[x, mast / 2, z]}>
        <cylinderGeometry args={[0.05, 0.062, mast, 16]} />
        <meshStandardMaterial color="#7d766c" roughness={0.35} metalness={0.7} />
      </mesh>

      <mesh position={[x, mast - 0.12, z]}>
        <boxGeometry args={[0.085, 0.24, 0.085]} />
        <meshStandardMaterial color="#4a453f" roughness={0.4} metalness={0.65} />
      </mesh>

      <group position={[x, mast, z]} quaternion={aim}>
        <mesh>
          <boxGeometry args={[0.26, 0.19, 0.23]} />
          <meshStandardMaterial color="#2a2724" roughness={0.38} metalness={0.75} />
        </mesh>
        <mesh position={[0, 0, -0.117]}>
          <circleGeometry args={[0.07, 24]} />
          <meshBasicMaterial color="#ffe9c8" toneMapped={false} />
        </mesh>
      </group>

      <primitive object={target} position={[0, 0.55, 0]} />
      <spotLight
        position={[x, mast, z]}
        target={target}
        angle={0.42}
        penumbra={0.8}
        intensity={48}
        distance={14}
        decay={1.7}
        color="#fff0d6"
      />
    </group>
  );
}

/**
 * The turntable the car stands on: a solid slab plus a hairline rim, so the car
 * has a surface to sit on rather than floating in the void. Its top face sits at
 * y = 0 so the wheels still read as touching the deck, and it is sized just
 * inside the contact-shadow plane so the soft shadow never spills off the edge.
 */
function VehiclePlatform() {
  return (
    <group>
      <mesh position-y={-PLATFORM_DEPTH / 2} receiveShadow>
        <cylinderGeometry args={[PLATFORM_RADIUS, PLATFORM_RADIUS, PLATFORM_DEPTH, 96]} />
        <meshStandardMaterial
          color="#0e0d0c"
          roughness={0.88}
          metalness={0.04}
          envMapIntensity={0.45}
        />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position-y={0.002}>
        <ringGeometry args={[PLATFORM_RADIUS - 0.05, PLATFORM_RADIUS, 96]} />
        <meshBasicMaterial color="#c2612f" transparent opacity={0.55} />
      </mesh>

      <PlatformLight />
    </group>
  );
}

export default function VehicleScene({
  paintName = "aerolite",
  wheelFinish = "satin",
  reducedMotion = false,
  onReady,
  markerAnchors,
  markerTargetRef,
  driveProgress,
}: {
  paintName?: string;
  wheelFinish?: string;
  reducedMotion?: boolean;
  onReady?: () => void;
  /** World-space points to project into the DOM overlay each frame. */
  markerAnchors?: [number, number, number][];
  /** Overlay whose direct children, in order, receive those projections. */
  markerTargetRef?: RefObject<HTMLDivElement | null>;
  /** Scroll progress (0→1) that drives the camera instead of OrbitControls. */
  driveProgress?: { current: number };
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
        <VehicleModel
          paint={paint}
          paintStops={driveProgress ? PAINT_DRIVE : undefined}
          paintProgress={driveProgress}
          wheelFinish={finish}
          onReady={onReady}
        />
      </Suspense>

      <VehiclePlatform />

      <ContactShadows
        position={[0, 0.002, 0]}
        scale={5.5}
        far={2.2}
        blur={2.4}
        opacity={0.72}
        resolution={512}
        frames={1}
        color="#000000"
      />

      {driveProgress ? (
        <CameraDrive progress={driveProgress} />
      ) : (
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
      )}

      {markerAnchors && markerTargetRef && (
        <MarkerProjector anchors={markerAnchors} targetRef={markerTargetRef} />
      )}
    </Canvas>
  );
}
