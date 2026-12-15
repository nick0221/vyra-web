/**
 * VYRA VELA — vehicle dimensions and the SVG fallback profile.
 *
 * The car shown in 3D is a real mesh (`public/sports_car.glb`), so this module no
 * longer builds geometry. What remains is the single source of truth for the
 * vehicle's real-world dimensions, which the 3D model is normalised against, and
 * the side profile drawn as an SVG before the canvas hydrates or when WebGL is
 * unavailable — both derive from `VEHICLE`, so they cannot drift apart.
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
