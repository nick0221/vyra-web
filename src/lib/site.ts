/**
 * Single source of truth for brand copy, navigation and route availability.
 *
 * NAVIGATION RULE: an entry may only appear in `navigation` once its route
 * exists and works. This is what keeps the site free of dead links while
 * milestones land one at a time.
 */

export const site = {
  brand: "VYRA",
  brandLegal: "Vyra Motors",
  model: "VELA",
  tagline: "A grand tourer, made slowly.",
  description:
    "VYRA VELA — a low-volume electric grand tourer. Explore the design, build a specification, and request a private viewing.",
  url: "https://vyra.example", // [PLACEHOLDER] replace with the production domain
} as const;

export type NavItem = {
  href: string;
  label: string;
  /** Shown as a two-digit prefix in the mobile overlay. */
  index: string;
};

/**
 * Empty until each route ships. Add entries as the corresponding milestone
 * lands — never ahead of it.
 */
export const navigation: NavItem[] = [];

/** Set once /book exists. Null keeps the header free of a dead CTA. */
export const primaryCta: NavItem | null = null;
