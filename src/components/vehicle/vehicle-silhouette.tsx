import {
  VEHICLE,
  WHEEL_POSITIONS,
  profileViewBox,
  silhouettePaths,
  toProfileX,
  toProfileY,
} from "@/lib/vehicle/geometry";

/**
 * Static side profile drawn from the same section table as the 3D body.
 *
 * It is the server-rendered frame before the canvas hydrates, and the permanent
 * experience when WebGL is unavailable or the visitor prefers reduced motion.
 * Because it derives from the same data, the fallback can never drift out of
 * sync with the 3D model.
 */
export function VehicleSilhouette({
  className,
  title = "VYRA VELA side profile",
}: {
  className?: string;
  title?: string;
}) {
  const { body, glass } = silhouettePaths();
  const wheelRadius = VEHICLE.wheelRadius * 100;
  const ground = toProfileY(0);

  return (
    <svg
      role="img"
      aria-label={title}
      viewBox={profileViewBox()}
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{title}</title>

      {/* Contact shadow */}
      <ellipse
        cx={toProfileX(0)}
        cy={ground - 1}
        rx={VEHICLE.length * 46}
        ry={7}
        fill="#000000"
        opacity={0.55}
      />

      {WHEEL_POSITIONS.map((wheel, index) => (
        <g key={`${wheel.x}-${wheel.z}-${index}`}>
          <circle
            cx={toProfileX(wheel.z)}
            cy={toProfileY(wheelRadius)}
            r={wheelRadius}
            stroke="currentColor"
            strokeOpacity={0.35}
            strokeWidth={3}
          />
          <circle
            cx={toProfileX(wheel.z)}
            cy={toProfileY(wheelRadius)}
            r={wheelRadius * 0.55}
            stroke="currentColor"
            strokeOpacity={0.18}
            strokeWidth={2}
          />
        </g>
      ))}

      <path d={body} fill="currentColor" fillOpacity={0.14} stroke="currentColor" strokeWidth={2} />
      <path d={glass} fill="currentColor" fillOpacity={0.06} stroke="currentColor" strokeWidth={1.5} />

      {/* Ground line */}
      <line
        x1={0}
        y1={ground}
        x2={VEHICLE.length * 100}
        y2={ground}
        stroke="currentColor"
        strokeOpacity={0.2}
        strokeWidth={1}
      />
    </svg>
  );
}
