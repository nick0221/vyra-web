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
export const navigation: NavItem[] = [
  { href: "/design", label: "Design", index: "01" },
  { href: "/configure", label: "Build", index: "02" },
  { href: "/showrooms", label: "Showrooms", index: "03" },
  { href: "/contact", label: "Contact", index: "04" },
];

/** The single conversion path. Now that /book exists, the header can carry it. */
export const primaryCta: NavItem | null = {
  href: "/book",
  label: "Book a viewing",
  index: "03",
};

/**
 * Long-form chapters for the home scroll narrative. Qualitative on purpose —
 * no figures that would need a source we do not have yet.
 */
export const narrative = [
  {
    index: "01",
    kicker: "Silence",
    title: "The quiet is not incidental.",
    body: "A grand tourer is a room you sit in for six hours. Sealing, insulation and the absence of an engine note are designed together, so the cabin settles into a low, even hush that conversation does not have to rise above.",
  },
  {
    index: "02",
    kicker: "Weight",
    title: "Mass is the enemy of feel.",
    body: "Every bracket is drawn twice: once to do its job, once to do it with less material. Removing weight high in the car changes the way it turns far more than adding power ever will.",
  },
  {
    index: "03",
    kicker: "Scarcity",
    title: "Volume stays small on purpose.",
    body: "VELA is built to order by a small team, and signed at completion. The limit is not demand. It is the number of people who can build one properly.",
  },
] as const;

