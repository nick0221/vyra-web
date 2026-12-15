import { VEHICLE } from "@/lib/vehicle/geometry";

/**
 * Annotations for the design explorer.
 *
 * Each anchor is a position in the same world space the body loft is built in
 * (metres, +X right, +Y up, +Z rearward), so a marker stays stuck to the part it
 * describes as the camera orbits. Numbers are read off `VEHICLE` where the
 * geometry already defines them, rather than duplicated by hand.
 */
export type Hotspot = {
  id: string;
  index: string;
  title: string;
  kicker: string;
  body: string;
  /** Marker position in vehicle world space, on the near side. */
  anchor: [number, number, number];
};

const shoulderX = VEHICLE.width / 2;
const { wheelRadius, wheelbase } = VEHICLE;
const axle = wheelbase / 2;

export const hotspots: Hotspot[] = [
  {
    id: "lamp",
    index: "01",
    title: "Lamp blade",
    kicker: "Lighting",
    body: "One light, one line. The lamp is recessed into a dark band pressed into the nose rather than grafted onto it, so nothing interrupts the front surface.",
    anchor: [shoulderX * 0.45, 0.56, -2.31],
  },
  {
    id: "canopy",
    index: "02",
    title: "Canopy",
    kicker: "Glazing",
    body: "A single piece of glass over the cabin. No pillar crosses the driver's outward view, and a body-coloured shelf runs the full length of the beltline.",
    anchor: [0.55, 1.16, 0.1],
  },
  {
    id: "shoulder",
    index: "03",
    title: "Shoulder",
    kicker: "Body",
    body: "The widest point of the car sits deliberately low, just above the wheels. Everything above it tucks inward, which is what makes the car look planted rather than tall.",
    anchor: [shoulderX * 0.98, 0.75, 0.2],
  },
  {
    id: "sill",
    index: "04",
    title: "Sill",
    kicker: "Body",
    body: "A flat floor and a tucked rocker keep the mass in the middle of the car. The sill is the closest surface to the road, so it takes the hardest hits and is left unadorned.",
    anchor: [shoulderX * 0.92, 0.17, -0.35],
  },
  {
    id: "wheel",
    index: "05",
    title: "Wheel and brake",
    kicker: "Chassis",
    body: "A forged multi-spoke wheel over a carbon-ceramic disc, with the caliper visible through the gaps. The arch is cut to the tyre with an even margin all round rather than a token flare.",
    anchor: [shoulderX * 0.95, wheelRadius, -axle],
  },
  {
    id: "tail",
    index: "06",
    title: "Kamm tail",
    kicker: "Aero",
    body: "The tail is cut off rather than tapered away. It ends in a near-vertical panel, which gives the rear lamp somewhere honest to sit and leaves a clean wake.",
    anchor: [shoulderX * 0.5, 0.66, 2.31],
  },
];
