/**
 * The VYRA mark.
 *
 * A V with a smaller V echoed inside it, one stroke of each in copper. The outer
 * V is the initial; the inner one is the after-image, which is the whole idea of
 * "quiet velocity" — the shape has already moved on. Deliberately geometric and
 * stroke-only: it has to survive at 16px in a browser tab and at 80px on a plinth.
 *
 * Draws in `currentColor` so it takes the surrounding text colour; the echo keeps
 * the brand's only accent. Decorative everywhere it appears next to the wordmark,
 * so it is hidden from assistive tech.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path d="M5.5 6.5 16 26.5 26.5 6.5" stroke="currentColor" strokeWidth="2.3" />
      <path
        d="M11.5 9 16 17.2 20.5 9"
        stroke="var(--color-copper-bright)"
        strokeWidth="1.4"
      />
    </svg>
  );
}