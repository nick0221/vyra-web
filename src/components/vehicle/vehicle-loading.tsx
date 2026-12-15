import { cn } from "@/lib/cn";

/**
 * What the viewer shows while the 3D scene is fetched, parsed and compiled.
 *
 * Previously this slot held the SVG profile, which read as a thin line drawing of
 * a car rather than a stage being prepared. It is now a brand lockup over a hairline
 * track with a copper segment walking it (`.load-track` in `globals.css`), drawn
 * straight onto the page's basalt so it can fade out on the first rendered frame
 * without a flash.
 *
 * Purely decorative: the viewer's wrapper already carries the accessible name, and
 * a loading indicator announced as an image would only be noise, so it is hidden
 * from assistive tech. `pointer-events-none` keeps the drag-to-rotate gesture free
 * for the moment the canvas arrives.
 */
export function VehicleLoading({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-700",
        className,
      )}
    >
      <div className="flex flex-col items-center gap-5">
        <span className="label text-ash/70">Preparing the VELA</span>
        <span className="load-track block h-px w-40 bg-hairline" />
      </div>
    </div>
  );
}
