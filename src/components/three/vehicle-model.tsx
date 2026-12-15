"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { VEHICLE } from "@/lib/vehicle/geometry";

type Paint = { colour: string; metalness: number; roughness: number };
type Finish = { trim: string; roughness: number };

/**
 * A real car mesh, loaded from `/public`.
 *
 * The asset is authored in its own units and axis frame, so it is normalised at
 * runtime — scaled to the scene's vehicle length, dropped onto the ground plane,
 * recentred on the origin and turned nose-forward to `-Z`. That keeps the camera
 * rig, the contact shadow and the design hotspots working against one set of
 * numbers instead of two.
 */
const MODEL_URL = "/sports_car.glb";

/**
 * The paint material the asset uses for its outer shell: the doors, fenders,
 * quarters, bonnet and roof. Identified by rendering each candidate material in
 * a distinct colour — see the note in `tuneMaterial`.
 */
const BODY_MATERIALS = ["rcc600lt_badges", "rcc600lt_lightsnoon"];

/**
 * Lower cladding — splitter, sill blades, bumper surround. Left dark on purpose:
 * on the real car these are the black aero pack, and painting them body-colour
 * would flatten the front into one slab.
 */
const TRIM_MATERIALS = ["material_0", "rcc600lt_misc"];

/**
 * Tunes one of the asset's own materials rather than replacing it. The model is
 * authored with sensible per-part colours (carbon, chrome, red lens, headlight
 * glass), so the job here is only to repaint the shell, swap the wheel finish,
 * deepen the glazing and turn on reflections — everything else is left as the
 * artist set it.
 */
function tuneMaterial(source: THREE.Material, paint: Paint, finish: Finish): THREE.Material {
  const key = (source.name || "").toLowerCase();

  if (BODY_MATERIALS.includes(key)) {
    const body = new THREE.MeshPhysicalMaterial({
      name: source.name,
      color: paint.colour,
      metalness: paint.metalness,
      roughness: paint.roughness,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      reflectivity: 0.5,
      envMapIntensity: 1.2,
    });
    source.dispose();
    return body;
  }

  if (TRIM_MATERIALS.includes(key)) {
    const trim = new THREE.MeshPhysicalMaterial({
      name: source.name,
      color: "#a9a49b",
      metalness: 0.2,
      roughness: 0.55,
      clearcoat: 0.5,
      clearcoatRoughness: 0.25,
      envMapIntensity: 1.0,
    });
    source.dispose();
    return trim;
  }

  // The mesh uses its "interior colour" material for a few accent panels as well
  // as the seats; grey keeps the car monochrome instead of spotting it with red.
  if (key.includes("interiorcolor")) {
    const accent = source.clone() as THREE.MeshStandardMaterial;
    accent.color.set("#8f8a82");
    accent.envMapIntensity = 1.0;
    return accent;
  }

  if (key.includes("window") || key.includes("glass")) {
    const glass = new THREE.MeshPhysicalMaterial({
      name: source.name,
      color: "#06090c",
      metalness: 0.15,
      roughness: 0.05,
      transparent: true,
      opacity: 0.55,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.8,
      side: THREE.DoubleSide,
    });
    source.dispose();
    return glass;
  }

  const material = source.clone() as THREE.MeshStandardMaterial;
  material.envMapIntensity = 1.15;

  if (key.includes("wheel") && !key.includes("tyre")) {
    material.color.set(finish.trim);
    material.metalness = 1;
    material.roughness = finish.roughness;
  } else if (key.includes("tyre")) {
    material.roughness = 0.9;
    material.metalness = 0.02;
  } else if (key.includes("headlight") || key.includes("runninglight")) {
    material.emissive = new THREE.Color("#fff3df");
    material.emissiveIntensity = 1.2;
  } else if (key.includes("taillight") || key.includes("chmsl")) {
    material.color.set("#8a8580");
    material.emissive = new THREE.Color("#000000");
    material.emissiveIntensity = 0;
    material.roughness = 0.4;
    material.metalness = 0.3;
  }

  return material;
}

export function VehicleModel({
  paint,
  paintStops,
  paintProgress,
  wheelFinish,
  onReady,
}: {
  paint: Paint;
  /** Stop list for the drive's colour sweep; only used with `paintProgress`. */
  paintStops?: Paint[];
  /** Scroll progress (0→1) that walks the shell through `paintStops`. */
  paintProgress?: { current: number };
  wheelFinish: Finish;
  onReady?: () => void;
}) {
  const scene = useGLTF(MODEL_URL).scene;
  const invalidate = useThree((state) => state.invalidate);

  /** Shell materials only — the parts `tuneMaterial` repainted body colour. */
  const body = useRef<THREE.MeshPhysicalMaterial[]>([]);

  const stops = useMemo(
    () =>
      (paintStops ?? []).map((stop) => ({
        colour: new THREE.Color(stop.colour),
        metalness: stop.metalness,
        roughness: stop.roughness,
      })),
    [paintStops],
  );
  const sweep = useMemo(() => new THREE.Color(), []);

  /**
   * The colour sweep across the drive. Written straight onto the shell material
   * each frame, so the paint changes continuously instead of stepping between
   * finishes at the chapter breaks.
   */
  useFrame(() => {
    if (!paintProgress || stops.length < 2) return;

    const t = THREE.MathUtils.clamp(paintProgress.current ?? 0, 0, 1);
    const position = t * (stops.length - 1);
    const index = Math.min(Math.floor(position), stops.length - 2);
    const a = stops[index];
    const b = stops[index + 1];
    const f = position - index;

    sweep.copy(a.colour).lerp(b.colour, f);
    const metalness = a.metalness + (b.metalness - a.metalness) * f;
    const roughness = a.roughness + (b.roughness - a.roughness) * f;

    for (const material of body.current) {
      material.color.copy(sweep);
      material.metalness = metalness;
      material.roughness = roughness;
    }
  });

  const fit = useMemo(() => {
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const centre = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(centre);

    return {
      scale: VEHICLE.length / size.z,
      offset: [-centre.x, -box.min.y, -centre.z] as [number, number, number],
    };
  }, [scene]);

  useEffect(() => {
    const cache = new Map<THREE.Material, THREE.Material>();
    body.current = [];

    const tune = (source: THREE.Material) => {
      let material = cache.get(source);
      if (!material) {
        material = tuneMaterial(source, paint, wheelFinish);
        cache.set(source, material);
        if (BODY_MATERIALS.includes((source.name || "").toLowerCase())) {
          body.current.push(material as THREE.MeshPhysicalMaterial);
        }
      }
      return material;
    };

    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;

      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const source = mesh.material;
      const list = Array.isArray(source) ? source : [source];
      const next = list.map(tune);
      mesh.material = Array.isArray(source) ? next : next[0];
    });

    return () => cache.forEach((material) => material.dispose());
  }, [scene, paint, wheelFinish]);

  // The canvas may run on demand (reduced motion); nudge a few frames so the
  // first real paint lands, then report readiness so the SVG profile fades out.
  useEffect(() => {
    let remaining = 5;
    let frame = 0;
    const tick = () => {
      invalidate();
      remaining -= 1;
      if (remaining > 0) frame = requestAnimationFrame(tick);
      else onReady?.();
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [invalidate, onReady]);

  return (
    <group scale={fit.scale}>
      <group rotation={[0, Math.PI, 0]}>
        <group position={fit.offset}>
          <primitive object={scene} />
        </group>
      </group>
    </group>
  );
}

useGLTF.preload(MODEL_URL);
