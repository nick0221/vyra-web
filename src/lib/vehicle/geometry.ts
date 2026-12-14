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
 * Fillet size per interior vertex: floor corner, shoulder, top corner. The
 * shoulder is deliberately tight — that crease is what reads as a car's
 * character line instead of a loaf of bread.
 */
const ROUNDS = [0.26, 0.16, 0.18];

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
 * Lower body: nose to tail.
 *
 * The `yBottom` column is not a flat floor — it lifts to 0.53 (and the floor
 * widens to the tyre's outer face) over each axle. That single change cuts the
 * wheel arches: the loft's lower edge becomes the arch line and the flared floor
 * becomes the arch lip. It is the cheapest way to get a believable car out of a
 * pure loft, with no booleans and no CSG dependency.
 *
 * The nose and tail are near-vertical kamm faces, so the light bars have a flat
 * panel to sit on instead of poking through a taper.
 */
export const BODY_SECTIONS: Section[] = [
  // Nose — flat bonnet, near-vertical front face
  { z: -2.31, halfWidth: 0.685, topHalfWidth: 0.60, bottomHalfWidth: 0.60, yBottom: 0.30, yTop: 0.795, shoulderY: 0.50 },
  { z: -2.29, halfWidth: 0.775, topHalfWidth: 0.68, bottomHalfWidth: 0.66, yBottom: 0.285, yTop: 0.800, shoulderY: 0.55 },
  { z: -2.24, halfWidth: 0.860, topHalfWidth: 0.745, bottomHalfWidth: 0.72, yBottom: 0.255, yTop: 0.806, shoulderY: 0.60 },
  { z: -2.14, halfWidth: 0.925, topHalfWidth: 0.795, bottomHalfWidth: 0.775, yBottom: 0.225, yTop: 0.812, shoulderY: 0.645 },
  { z: -2.02, halfWidth: 0.958, topHalfWidth: 0.823, bottomHalfWidth: 0.80, yBottom: 0.20, yTop: 0.818, shoulderY: 0.672 },
  { z: -1.92, halfWidth: 0.970, topHalfWidth: 0.833, bottomHalfWidth: 0.81, yBottom: 0.17, yTop: 0.822, shoulderY: 0.685 },
  { z: -1.88, halfWidth: 0.972, topHalfWidth: 0.835, bottomHalfWidth: 0.812, yBottom: 0.16, yTop: 0.824, shoulderY: 0.69 },

  // Front arch — a circular cut of radius 0.40 about the axle at z = -1.43
  { z: -1.84, halfWidth: 0.972, topHalfWidth: 0.835, bottomHalfWidth: 0.812, yBottom: 0.160, yTop: 0.825, shoulderY: 0.690 },
  { z: -1.82, halfWidth: 0.974, topHalfWidth: 0.837, bottomHalfWidth: 0.90, yBottom: 0.438, yTop: 0.828, shoulderY: 0.705 },
  { z: -1.76, halfWidth: 0.977, topHalfWidth: 0.839, bottomHalfWidth: 0.935, yBottom: 0.576, yTop: 0.832, shoulderY: 0.735 },
  { z: -1.68, halfWidth: 0.979, topHalfWidth: 0.841, bottomHalfWidth: 0.955, yBottom: 0.662, yTop: 0.836, shoulderY: 0.765 },
  { z: -1.58, halfWidth: 0.981, topHalfWidth: 0.844, bottomHalfWidth: 0.968, yBottom: 0.721, yTop: 0.841, shoulderY: 0.788 },
  { z: -1.50, halfWidth: 0.982, topHalfWidth: 0.845, bottomHalfWidth: 0.972, yBottom: 0.744, yTop: 0.845, shoulderY: 0.800 },
  { z: -1.43, halfWidth: 0.983, topHalfWidth: 0.846, bottomHalfWidth: 0.974, yBottom: 0.750, yTop: 0.848, shoulderY: 0.804 },
  { z: -1.36, halfWidth: 0.982, topHalfWidth: 0.845, bottomHalfWidth: 0.972, yBottom: 0.744, yTop: 0.851, shoulderY: 0.800 },
  { z: -1.28, halfWidth: 0.981, topHalfWidth: 0.844, bottomHalfWidth: 0.968, yBottom: 0.721, yTop: 0.854, shoulderY: 0.788 },
  { z: -1.18, halfWidth: 0.979, topHalfWidth: 0.841, bottomHalfWidth: 0.955, yBottom: 0.662, yTop: 0.858, shoulderY: 0.765 },
  { z: -1.10, halfWidth: 0.977, topHalfWidth: 0.839, bottomHalfWidth: 0.935, yBottom: 0.576, yTop: 0.861, shoulderY: 0.735 },
  { z: -1.04, halfWidth: 0.975, topHalfWidth: 0.837, bottomHalfWidth: 0.90, yBottom: 0.438, yTop: 0.864, shoulderY: 0.705 },
  { z: -1.00, halfWidth: 0.973, topHalfWidth: 0.836, bottomHalfWidth: 0.83, yBottom: 0.160, yTop: 0.866, shoulderY: 0.692 },
  { z: -0.96, halfWidth: 0.971, topHalfWidth: 0.834, bottomHalfWidth: 0.80, yBottom: 0.160, yTop: 0.868, shoulderY: 0.69 },

  // Sill between the arches
  { z: -0.70, halfWidth: 0.975, topHalfWidth: 0.838, bottomHalfWidth: 0.795, yBottom: 0.157, yTop: 0.874, shoulderY: 0.68 },
  { z: -0.35, halfWidth: 0.979, topHalfWidth: 0.843, bottomHalfWidth: 0.79, yBottom: 0.155, yTop: 0.880, shoulderY: 0.685 },
  { z: 0.00, halfWidth: 0.983, topHalfWidth: 0.848, bottomHalfWidth: 0.79, yBottom: 0.155, yTop: 0.887, shoulderY: 0.692 },
  { z: 0.35, halfWidth: 0.986, topHalfWidth: 0.852, bottomHalfWidth: 0.795, yBottom: 0.157, yTop: 0.893, shoulderY: 0.70 },
  { z: 0.70, halfWidth: 0.988, topHalfWidth: 0.855, bottomHalfWidth: 0.80, yBottom: 0.16, yTop: 0.899, shoulderY: 0.707 },
  { z: 0.93, halfWidth: 0.987, topHalfWidth: 0.854, bottomHalfWidth: 0.81, yBottom: 0.17, yTop: 0.902, shoulderY: 0.71 },
  { z: 0.96, halfWidth: 0.986, topHalfWidth: 0.853, bottomHalfWidth: 0.84, yBottom: 0.25, yTop: 0.903, shoulderY: 0.715 },

  // Rear arch — the same circular cut about the axle at z = +1.43
  { z: 1.00, halfWidth: 0.986, topHalfWidth: 0.853, bottomHalfWidth: 0.83, yBottom: 0.160, yTop: 0.904, shoulderY: 0.72 },
  { z: 1.04, halfWidth: 0.987, topHalfWidth: 0.854, bottomHalfWidth: 0.90, yBottom: 0.438, yTop: 0.905, shoulderY: 0.735 },
  { z: 1.10, halfWidth: 0.987, topHalfWidth: 0.854, bottomHalfWidth: 0.935, yBottom: 0.576, yTop: 0.905, shoulderY: 0.755 },
  { z: 1.18, halfWidth: 0.988, topHalfWidth: 0.855, bottomHalfWidth: 0.955, yBottom: 0.662, yTop: 0.907, shoulderY: 0.775 },
  { z: 1.28, halfWidth: 0.990, topHalfWidth: 0.857, bottomHalfWidth: 0.968, yBottom: 0.721, yTop: 0.908, shoulderY: 0.795 },
  { z: 1.36, halfWidth: 0.991, topHalfWidth: 0.858, bottomHalfWidth: 0.972, yBottom: 0.744, yTop: 0.910, shoulderY: 0.805 },
  { z: 1.43, halfWidth: 0.992, topHalfWidth: 0.859, bottomHalfWidth: 0.974, yBottom: 0.750, yTop: 0.911, shoulderY: 0.808 },
  { z: 1.50, halfWidth: 0.991, topHalfWidth: 0.858, bottomHalfWidth: 0.972, yBottom: 0.744, yTop: 0.911, shoulderY: 0.805 },
  { z: 1.58, halfWidth: 0.989, topHalfWidth: 0.856, bottomHalfWidth: 0.955, yBottom: 0.721, yTop: 0.910, shoulderY: 0.795 },
  { z: 1.68, halfWidth: 0.987, topHalfWidth: 0.854, bottomHalfWidth: 0.935, yBottom: 0.662, yTop: 0.909, shoulderY: 0.775 },
  { z: 1.76, halfWidth: 0.985, topHalfWidth: 0.852, bottomHalfWidth: 0.90, yBottom: 0.576, yTop: 0.908, shoulderY: 0.755 },
  { z: 1.82, halfWidth: 0.984, topHalfWidth: 0.851, bottomHalfWidth: 0.86, yBottom: 0.438, yTop: 0.907, shoulderY: 0.73 },
  { z: 1.86, halfWidth: 0.982, topHalfWidth: 0.849, bottomHalfWidth: 0.80, yBottom: 0.160, yTop: 0.906, shoulderY: 0.715 },

  // Rear haunch and kamm tail — flat deck, near-vertical tail face
  { z: 1.90, halfWidth: 0.978, topHalfWidth: 0.846, bottomHalfWidth: 0.80, yBottom: 0.18, yTop: 0.902, shoulderY: 0.70 },
  { z: 2.00, halfWidth: 0.965, topHalfWidth: 0.834, bottomHalfWidth: 0.795, yBottom: 0.18, yTop: 0.897, shoulderY: 0.69 },
  { z: 2.10, halfWidth: 0.940, topHalfWidth: 0.812, bottomHalfWidth: 0.785, yBottom: 0.18, yTop: 0.891, shoulderY: 0.675 },
  { z: 2.20, halfWidth: 0.900, topHalfWidth: 0.778, bottomHalfWidth: 0.76, yBottom: 0.19, yTop: 0.884, shoulderY: 0.655 },
  { z: 2.27, halfWidth: 0.860, topHalfWidth: 0.742, bottomHalfWidth: 0.735, yBottom: 0.20, yTop: 0.878, shoulderY: 0.638 },
  { z: 2.31, halfWidth: 0.840, topHalfWidth: 0.725, bottomHalfWidth: 0.72, yBottom: 0.21, yTop: 0.874, shoulderY: 0.628 },
];

/**
 * Glasshouse: a single-piece canopy. Its widest point sits only a few
 * centimetres inboard of the body's shoulder, so side glass is visible from
 * three-quarter and profile views instead of hiding under a wide shelf. The
 * base ring is sunk below the body's top panel at every station, so the loft's
 * flat underside never shows through as a dark shelf.
 */
export const GREENHOUSE_SECTIONS: Section[] = [
  { z: -0.78, halfWidth: 0.700, topHalfWidth: 0.655, bottomHalfWidth: 0.680, yBottom: 0.838, yTop: 0.950, shoulderY: 0.900 },
  { z: -0.72, halfWidth: 0.735, topHalfWidth: 0.685, bottomHalfWidth: 0.710, yBottom: 0.845, yTop: 1.010, shoulderY: 0.930 },
  { z: -0.52, halfWidth: 0.765, topHalfWidth: 0.705, bottomHalfWidth: 0.745, yBottom: 0.855, yTop: 1.075, shoulderY: 0.960 },
  { z: -0.28, halfWidth: 0.790, topHalfWidth: 0.720, bottomHalfWidth: 0.775, yBottom: 0.860, yTop: 1.145, shoulderY: 1.005 },
  { z: 0.00, halfWidth: 0.800, topHalfWidth: 0.720, bottomHalfWidth: 0.785, yBottom: 0.858, yTop: 1.225, shoulderY: 1.055 },
  { z: 0.28, halfWidth: 0.800, topHalfWidth: 0.700, bottomHalfWidth: 0.785, yBottom: 0.868, yTop: 1.278, shoulderY: 1.095 },
  { z: 0.56, halfWidth: 0.790, topHalfWidth: 0.675, bottomHalfWidth: 0.775, yBottom: 0.872, yTop: 1.298, shoulderY: 1.115 },
  { z: 0.84, halfWidth: 0.768, topHalfWidth: 0.640, bottomHalfWidth: 0.752, yBottom: 0.878, yTop: 1.292, shoulderY: 1.110 },
  { z: 1.10, halfWidth: 0.735, topHalfWidth: 0.585, bottomHalfWidth: 0.720, yBottom: 0.878, yTop: 1.240, shoulderY: 1.075 },
  { z: 1.32, halfWidth: 0.690, topHalfWidth: 0.525, bottomHalfWidth: 0.672, yBottom: 0.874, yTop: 1.150, shoulderY: 1.005 },
  { z: 1.50, halfWidth: 0.640, topHalfWidth: 0.455, bottomHalfWidth: 0.622, yBottom: 0.868, yTop: 1.040, shoulderY: 0.945 },
  { z: 1.62, halfWidth: 0.595, topHalfWidth: 0.400, bottomHalfWidth: 0.575, yBottom: 0.862, yTop: 0.945, shoulderY: 0.900 },
  { z: 1.68, halfWidth: 0.560, topHalfWidth: 0.365, bottomHalfWidth: 0.540, yBottom: 0.858, yTop: 0.900, shoulderY: 0.880 },
];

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
