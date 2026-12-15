import { VEHICLE } from "@/lib/vehicle/geometry";

/**
 * The published VELA specification.
 *
 * [PLACEHOLDER] Every performance figure is invented for a fictional car. The
 * body dimensions are the exception: they are read from `VEHICLE`, the same
 * values the 3D model is normalised against, so the page and the render cannot
 * drift apart.
 */

/** Headline figures. Shown in the hero strip and nowhere else. */
export const headline = [
  { label: "Range", value: "482", unit: "mi" },
  { label: "0–62 mph", value: "3.1", unit: "s" },
  { label: "Peak output", value: "918", unit: "hp" },
  { label: "Kerb weight", value: "1,940", unit: "kg" },
] as const;

const metres = (value: number) => `${value.toFixed(2)} m`;

export const details = [
  {
    index: "01",
    title: "Powertrain",
    blurb: "Two motors, rear-biased, one reduction gear each.",
    rows: [
      { label: "Peak output", value: "918 hp" },
      { label: "Torque", value: "1,180 Nm" },
      { label: "Battery", value: "108 kWh usable" },
      { label: "Charge, 10–80%", value: "18 min" },
      { label: "Driven wheels", value: "All four" },
    ],
  },
  {
    index: "02",
    title: "Chassis",
    blurb: "Bonded aluminium spaceframe, body panels in one piece.",
    rows: [
      { label: "Length", value: metres(VEHICLE.length) },
      { label: "Width", value: metres(VEHICLE.width) },
      { label: "Height", value: metres(VEHICLE.height) },
      { label: "Wheelbase", value: metres(VEHICLE.wheelbase) },
      { label: "Kerb weight", value: "1,940 kg" },
    ],
  },
  {
    index: "03",
    title: "Cabin",
    blurb: "Two seats, and nothing between the driver and the road.",
    rows: [
      { label: "Seats", value: "Two" },
      { label: "Hides", value: "Full-grain, undyed thread" },
      { label: "Trim", value: "Open-pore timber, aluminium" },
      { label: "Display", value: "Single 12.3-inch panel" },
      { label: "Audio", value: "20 drivers, tuned per cabin" },
    ],
  },
] as const;
