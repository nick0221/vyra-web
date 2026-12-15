/**
 * Shared timing for the home-page drive.
 *
 * The drive is split into two halves: the design chapters, then the
 * specification. Both the stage (which copy is on screen) and the 3D scene
 * (which side of frame the car is aimed toward) have to agree on the handover,
 * so the boundary lives here rather than being duplicated on both sides.
 */

/** Progress at which the chapters hand over to the specification. */
export const DRIVE_SPEC_AT = 0.72;
