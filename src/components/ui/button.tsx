import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "quiet" | "ghost";

/**
 * Buttons are type-led: mono label case, square corners, no shadow. The only
 * motion is a colour change, which reduced-motion settings already shorten.
 */
const base =
  "label inline-flex items-center justify-center gap-2 text-[11px] transition-colors disabled:pointer-events-none disabled:opacity-40";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-bone px-6 py-3.5 text-basalt hover:bg-copper-bright",
  quiet:
    "border border-bone/25 px-6 py-3.5 text-bone hover:border-bone hover:bg-bone hover:text-basalt",
  ghost: "text-ash underline-offset-8 hover:text-bone hover:underline",
};

/** Same styling without the element, for `next/link` call sites. */
export function buttonStyles(variant: ButtonVariant = "primary", className?: string) {
  return cn(base, variants[variant], className);
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({ variant = "primary", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonStyles(variant, className)} {...props} />;
}
