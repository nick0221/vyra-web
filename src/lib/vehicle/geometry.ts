import * as THREE from "three";

/**
 * VYRA VELA — procedural body geometry.
 *
 * The car is lofted from a table of cross-sections rather than modelled by hand.
 * Each section is a rounded trapezoid — flat floor, tucked sill, widest point at
 * the shoulder, tumblehome above it, flat bonnet/deck panel on top. That shape
 * is what stops the loft reading as a loaf of bread: the shoulder line and the
 * top panel give the eye something to read as a car.
 *
 * WHY PROCEDURAL: this build has no Blender in the toolchain, so the mesh is
 * authored in code. It is deliberately a single, swappable `.glb` target — the
 * public surface of this module (a BufferGeometry plus wheel placement) is what
 * a future production model would replace.
 *
 * Units are metres, axis-aligned with +X right, +Y up, +Z rearward.
 */

export const VEHICLE = {
  length: 4.62,
  width: 1.98,
  height: 1.30,
  wheelbase: 2.86,
  wheelRadius: 0.35,
  wheelWidth: 0.3,
  trackHalfWidth: 0.845,
} as const;

export type Section = {
  /** Position along the length axis, metres. Negative is forward. */
  z: number;
  /** Half width at the widest point of the section. */
  halfWidth: number;
  /** Half width of the flat top panel. */
  topHalfWidth: number;
  /** Half width of the flat floor. */
  bottomHalfWidth: number;
  /** Lower edge of the section. */
  yBottom: number;
  /** Upper edge of the section. */
  yTop: number;
  /** Absolute height of the widest point. */
  shoulderY: number;
};

const EDGE_STEPS = 4;
const CORNER_STEPS = 3;
/**
 * Fillet size per interior vertex: rocker, shoulder, beltline corner. Kept tight
 * on purpose — a car reads as panels and creases, not as one soft volume. A big
 * fillet here is exactly what turns the body into a loaf of bread.
 */
const ROUNDS = [0.12, 0.10, 0.12];

/**
 * The right-hand half of a section outline, from the floor centre up to the top
 * centre, with every interior corner filleted by a quadratic curve.
 */
function roundedHalf(s: Section): [number, number][] {
  const verts: [number, number][] = [
    [0, s.yBottom],
    [s.bottomHalfWidth, s.yBottom],
    [s.halfWidth, s.shoulderY],
    [s.topHalfWidth, s.yTop],
    [0, s.yTop],
  ];

  const out: [number, number][] = [];
  const start: [number, number] = verts[0];

  out.push(start);

  const pushLine = (a: [number, number], b: [number, number]) => {
    for (let k = 1; k <= EDGE_STEPS; k += 1) {
      const f = k / EDGE_STEPS;
      out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
    }
  };

  for (let i = 1; i <= 3; i += 1) {
    const v = verts[i];
    const prev = verts[i - 1];
    const next = verts[i + 1];

    const inLen = Math.hypot(prev[0] - v[0], prev[1] - v[1]) || 1e-6;
    const outLen = Math.hypot(next[0] - v[0], next[1] - v[1]) || 1e-6;
    const t = Math.min(inLen, outLen) * ROUNDS[i - 1];

    const dIn: [number, number] = [(prev[0] - v[0]) / inLen, (prev[1] - v[1]) / inLen];
    const dOut: [number, number] = [(next[0] - v[0]) / outLen, (next[1] - v[1]) / outLen];

    const cornerStart: [number, number] = [v[0] + dIn[0] * t, v[1] + dIn[1] * t];
    const cornerEnd: [number, number] = [v[0] + dOut[0] * t, v[1] + dOut[1] * t];

    pushLine(out[out.length - 1], cornerStart);

    for (let k = 1; k <= CORNER_STEPS; k += 1) {
      const f = k / CORNER_STEPS;
      const u = 1 - f;
      out.push([
        u * u * cornerStart[0] + 2 * u * f * v[0] + f * f * cornerEnd[0],
        u * u * cornerStart[1] + 2 * u * f * v[1] + f * f * cornerEnd[1],
      ]);
    }
  }

  pushLine(out[out.length - 1], verts[verts.length - 1]);

  return out;
}

/** Sample count of a half ring — fixed, so every ring lines up vertex for vertex. */
function ringPoints(s: Section): [number, number][] {
  const half = roundedHalf(s);
  const ring: [number, number][] = [...half];
  for (let i = half.length - 2; i >= 1; i -= 1) {
    ring.push([-half[i][0], half[i][1]]);
  }
  return ring;
}

/**
 * Lower body: nose to tail, described by four numbers per station and derived
 * into a full section. The derivation is the whole trick:
 *
 * - The widest point (`halfWidth`) sits high, only 0.14 m below the beltline, so
 *   the sides are near-vertical and the bonnet/deck panel is wide and flat. Put
 *   that widest point at mid-height instead and the car becomes a barrel.
 * - The beltline corner tucks in only 0.035 m from the widest point, giving a
 *   crisp shoulder instead of a domed top.
 * - The rocker between the wheels tucks in 0.12 m; over an arch the lower edge
 *   runs out to the arch lip instead, so the fender stays flat over the tyre.
 *
 * `yBottom` lifts to 0.75 over each axle — that is the wheel arch. The loop is
 * sampled finely around the axle so the cut is a clean circle of radius 0.40,
 * clearing the 0.35 m tyre by a consistent margin.
 */
type Station = [z: number, halfWidth: number, yTop: number, yBottom: number];

function bodySection([z, halfWidth, yTop, yBottom]: Station): Section {
  const overArch = yBottom > 0.35;

  return {
    z,
    halfWidth,
    topHalfWidth: halfWidth - 0.035,
    bottomHalfWidth: overArch ? halfWidth - 0.012 : halfWidth - 0.12,
    yBottom,
    yTop,
    shoulderY: yTop - 0.14,
  };
}

const BODY_STATIONS: Station[] = [
  // Nose — wide front face with a wedge bonnet that drops to the leading edge
  [-2.31, 0.82, 0.68, 0.28],
  [-2.29, 0.87, 0.70, 0.26],
  [-2.24, 0.925, 0.735, 0.235],
  [-2.14, 0.955, 0.775, 0.21],
  [-2.02, 0.968, 0.80, 0.185],
  [-1.92, 0.972, 0.812, 0.168],
  [-1.88, 0.974, 0.82, 0.16],

  // Front arch — circular cut, radius 0.40, about the axle at z = -1.43
  [-1.84, 0.976, 0.828, 0.16],
  [-1.82, 0.977, 0.83, 0.44],
  [-1.76, 0.979, 0.833, 0.58],
  [-1.68, 0.981, 0.836, 0.665],
  [-1.58, 0.982, 0.84, 0.722],
  [-1.50, 0.983, 0.845, 0.745],
  [-1.43, 0.984, 0.848, 0.75],
  [-1.36, 0.983, 0.851, 0.745],
  [-1.28, 0.982, 0.854, 0.722],
  [-1.18, 0.98, 0.858, 0.665],
  [-1.10, 0.977, 0.861, 0.58],
  [-1.04, 0.975, 0.864, 0.44],
  [-1.00, 0.973, 0.866, 0.16],

  // Sill between the arches
  [-0.70, 0.977, 0.873, 0.155],
  [-0.35, 0.981, 0.879, 0.153],
  [0.0, 0.985, 0.885, 0.152],
  [0.35, 0.988, 0.891, 0.154],
  [0.70, 0.99, 0.897, 0.157],
  [0.93, 0.989, 0.901, 0.163],
  [0.96, 0.988, 0.903, 0.25],

  // Rear arch — same cut about the axle at z = +1.43
  [1.0, 0.988, 0.904, 0.16],
  [1.04, 0.989, 0.905, 0.44],
  [1.10, 0.989, 0.906, 0.58],
  [1.18, 0.99, 0.907, 0.665],
  [1.28, 0.991, 0.908, 0.722],
  [1.36, 0.992, 0.91, 0.745],
  [1.43, 0.993, 0.911, 0.75],
  [1.50, 0.992, 0.912, 0.745],
  [1.58, 0.991, 0.912, 0.722],
  [1.68, 0.989, 0.911, 0.665],
  [1.76, 0.987, 0.91, 0.58],
  [1.82, 0.985, 0.909, 0.44],
  [1.86, 0.983, 0.908, 0.16],

  // Rear haunch and kamm tail
  [1.90, 0.979, 0.905, 0.17],
  [2.00, 0.966, 0.899, 0.18],
  [2.10, 0.941, 0.893, 0.19],
  [2.20, 0.901, 0.886, 0.20],
  [2.27, 0.861, 0.88, 0.21],
  [2.31, 0.821, 0.874, 0.22],
];

export const BODY_SECTIONS: Section[] = BODY_STATIONS.map(bodySection);

/**
 * Glasshouse: one long fastback canopy. It starts at the cowl (z ≈ -0.98), so the
 * bonnet is long; it runs a low, gently crowned roof; and it flows down to the
 * deck at the tail. Every section is widest low and tapers to the roof, which is
 * the tumblehome that makes a cabin read as glass rather than a helmet.
 *
 * The base ring is sunk ~0.03 m into the body's top panel at every station, so
 * the canopy's own floor never appears as a dark shelf between glass and paint.
 */
type GlassStation = [z: number, halfWidth: number, roofHalfWidth: number, yBottom: number, yTop: number];

function glassSection([z, halfWidth, roofHalfWidth, yBottom, yTop]: GlassStation): Section {
  return {
    z,
    halfWidth,
    topHalfWidth: roofHalfWidth,
    bottomHalfWidth: halfWidth - 0.02,
    yBottom,
    yTop,
    shoulderY: Math.min(yBottom + 0.06, yTop - 0.02),
  };
}

const GLASS_STATIONS: GlassStation[] = [
  // Cowl / A-pillar base
  [-0.98, 0.62, 0.575, 0.835, 0.93],
  [-0.9, 0.71, 0.66, 0.838, 0.985],
  [-0.7, 0.8, 0.72, 0.842, 1.06],
  [-0.45, 0.85, 0.745, 0.846, 1.135],
  [-0.15, 0.87, 0.725, 0.851, 1.2],
  // Roof crown
  [0.15, 0.86, 0.69, 0.857, 1.25],
  [0.42, 0.84, 0.64, 0.862, 1.272],
  [0.7, 0.81, 0.59, 0.866, 1.266],
  // Fastback: rear glass down to the deck
  [0.98, 0.77, 0.53, 0.872, 1.23],
  [1.25, 0.7, 0.455, 0.876, 1.155],
  [1.5, 0.62, 0.38, 0.88, 1.055],
  [1.66, 0.55, 0.32, 0.878, 0.965],
  [1.74, 0.5, 0.28, 0.875, 0.92],
];

export const GREENHOUSE_SECTIONS: Section[] = GLASS_STATIONS.map(glassSection);

/* --------------------------------------------------------------------------
 * Surface lines for shutlines. Everything here samples the loft itself, so a
 * panel gap lies exactly on the skin instead of floating over a curved panel —
 * which is the failure mode that makes procedural cars look fake.
 * ------------------------------------------------------------------------ */

/** Linearly interpolate the section table at an arbitrary z. */
export function sectionAt(sections: Section[], z: number): Section {
  const first = sections[0];
  const last = sections[sections.length - 1];
  if (z <= first.z) return first;
  if (z >= last.z) return last;

  for (let i = 0; i < sections.length - 1; i += 1) {
    const a = sections[i];
    const b = sections[i + 1];
    if (z >= a.z && z <= b.z) {
      const t = b.z === a.z ? 0 : (z - a.z) / (b.z - a.z);
      const lerp = (p: number, q: number) => p + (q - p) * t;
      return {
        z,
        halfWidth: lerp(a.halfWidth, b.halfWidth),
        topHalfWidth: lerp(a.topHalfWidth, b.topHalfWidth),
        bottomHalfWidth: lerp(a.bottomHalfWidth, b.bottomHalfWidth),
        yBottom: lerp(a.yBottom, b.yBottom),
        yTop: lerp(a.yTop, b.yTop),
        shoulderY: lerp(a.shoulderY, b.shoulderY),
      };
    }
  }

  return last;
}

/** A vertical-ish line up one flank at a fixed z — a door's front or rear cut. */
export function sideCutPoints(
  sections: Section[],
  z: number,
  yLow: number,
  yHigh: number,
  xSign: 1 | -1,
): THREE.Vector3[] {
  return roundedHalf(sectionAt(sections, z))
    .filter(([x, y]) => y >= yLow && y <= yHigh && x > 0.1)
    .map(([x, y]) => new THREE.Vector3((x - 0.004) * xSign, y, z));
}

/** A fore-aft line at a constant height along one flank — beltline or sill. */
export function sideBeltPoints(
  sections: Section[],
  zFrom: number,
  zTo: number,
  yTarget: number,
  xSign: 1 | -1,
  steps = 28,
): THREE.Vector3[] {
  const points: THREE.Vector3[] = [];

  for (let i = 0; i <= steps; i += 1) {
    const z = zFrom + ((zTo - zFrom) * i) / steps;
    const half = roundedHalf(sectionAt(sections, z));
    let best: [number, number] | null = null;
    let bestDelta = Infinity;

    for (const [x, y] of half) {
      if (x < 0.15) continue;
      const delta = Math.abs(y - yTarget);
      if (delta < bestDelta) {
        bestDelta = delta;
        best = [x, y];
      }
    }

    if (best) points.push(new THREE.Vector3((best[0] - 0.004) * xSign, best[1], z));
  }

  return points;
}

/** A fore-aft line on the flat top panel at a constant x — a bonnet cut. */
export function topLinePoints(
  sections: Section[],
  x: number,
  zFrom: number,
  zTo: number,
  steps = 28,
): THREE.Vector3[] {
  const points: THREE.Vector3[] = [];

  for (let i = 0; i <= steps; i += 1) {
    const z = zFrom + ((zTo - zFrom) * i) / steps;
    points.push(new THREE.Vector3(x, sectionAt(sections, z).yTop - 0.004, z));
  }

  return points;
}

/** A line across the top panel at a fixed z — closing a bonnet cut. */
export function topCrossPoints(
  sections: Section[],
  z: number,
  xFrom: number,
  xTo: number,
  steps = 16,
): THREE.Vector3[] {
  const y = sectionAt(sections, z).yTop - 0.004;
  const points: THREE.Vector3[] = [];

  for (let i = 0; i <= steps; i += 1) {
    const x = xFrom + ((xTo - xFrom) * i) / steps;
    points.push(new THREE.Vector3(x, y, z));
  }

  return points;
}

/**
 * Loft a closed surface through the given sections.
 *
 * Rings run counter-clockwise seen from +Z; triangles are wound so normals face
 * outward, and both ends are capped so the mesh is watertight (important for
 * shadows and for the transmission material to behave).
 */
export function loftGeometry(sections: Section[]): THREE.BufferGeometry {
  if (sections.length < 2) throw new Error("loftGeometry needs at least two sections");

  const rings = sections.map(ringPoints);
  const count = rings[0].length;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const ringCount = sections.length;

  for (let i = 0; i < ringCount; i += 1) {
    const ring = rings[i];
    for (let j = 0; j < count; j += 1) {
      positions.push(ring[j][0], ring[j][1], sections[i].z);
      uvs.push(j / count, i / (ringCount - 1));
    }
  }

  for (let i = 0; i < ringCount - 1; i += 1) {
    for (let j = 0; j < count; j += 1) {
      const next = (j + 1) % count;
      const a = i * count + j;
      const b = i * count + next;
      const c = (i + 1) * count + j;
      const d = (i + 1) * count + next;

      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  // Caps: a fan around each end section's centre.
  const capStart = positions.length / 3;
  const first = sections[0];
  const last = sections[ringCount - 1];
  positions.push(0, (first.yTop + first.yBottom) / 2, first.z);
  uvs.push(0.5, 0.5);
  const frontCentre = capStart;

  positions.push(0, (last.yTop + last.yBottom) / 2, last.z);
  uvs.push(0.5, 0.5);
  const rearCentre = capStart + 1;

  for (let j = 0; j < count; j += 1) {
    const next = (j + 1) % count;
    // Front cap faces -Z, so reverse the winding.
    indices.push(frontCentre, next, j);
    const rearOffset = (ringCount - 1) * count;
    indices.push(rearCentre, rearOffset + j, rearOffset + next);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  return geometry;
}

/**
 * A 2D side profile of the body, as an SVG path. Used for the no-WebGL fallback
 * so it is the same shape as the 3D car rather than a generic placeholder.
 */
export const PROFILE = { scale: 100, pad: 0.4 } as const;

export function toProfileX(z: number): number {
  return (z + VEHICLE.length / 2) * PROFILE.scale;
}

export function toProfileY(y: number): number {
  return (VEHICLE.height + PROFILE.pad - y) * PROFILE.scale;
}

export function profileViewBox(): string {
  return `0 0 ${(VEHICLE.length * PROFILE.scale).toFixed(0)} ${((VEHICLE.height + PROFILE.pad) * PROFILE.scale).toFixed(0)}`;
}

export function silhouettePaths(sections: Section[] = BODY_SECTIONS): {
  body: string;
  glass: string;
} {
  const toX = toProfileX;
  const toY = toProfileY;

  const top = sections.map((s) => `${toX(s.z).toFixed(2)},${toY(s.yTop).toFixed(2)}`);
  const bottom = [...sections]
    .reverse()
    .map((s) => `${toX(s.z).toFixed(2)},${toY(s.yBottom).toFixed(2)}`);

  const body = `M ${top.join(" L ")} L ${bottom.join(" L ")} Z`;

  const glassTop = GREENHOUSE_SECTIONS.map(
    (s) => `${toX(s.z).toFixed(2)},${toY(s.yTop).toFixed(2)}`,
  );
  const glassBottom = [...GREENHOUSE_SECTIONS]
    .reverse()
    .map((s) => `${toX(s.z).toFixed(2)},${toY(s.yBottom).toFixed(2)}`);
  const glass = `M ${glassTop.join(" L ")} L ${glassBottom.join(" L ")} Z`;

  return { body, glass };
}

/** Wheel positions, shared by the 3D scene and the SVG fallback. */
export const WHEEL_POSITIONS = [
  { x: -VEHICLE.trackHalfWidth, z: -VEHICLE.wheelbase / 2, side: -1 },
  { x: VEHICLE.trackHalfWidth, z: -VEHICLE.wheelbase / 2, side: 1 },
  { x: -VEHICLE.trackHalfWidth, z: VEHICLE.wheelbase / 2, side: -1 },
  { x: VEHICLE.trackHalfWidth, z: VEHICLE.wheelbase / 2, side: 1 },
] as const;
