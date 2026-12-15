/**
 * Single source of truth for what can be specified on a VELA, and what it costs.
 *
 * The price a visitor sees is always recomputed here on the server from the
 * option ids in the URL — the browser is never trusted with a number. Keep this
 * file free of server-only imports so both sides can share it.
 *
 * [PLACEHOLDER] base price and option prices are invented for a fictional car.
 */

export type Selection = {
  paint: string;
  wheels: string;
  interior: string;
};

export type CatalogOption = {
  id: string;
  label: string;
  /** Short qualifier shown under the label. */
  note?: string;
  /** Added to the base price, in whole pounds. */
  price: number;
  /** Colour chip. Omitted for options that have no meaningful swatch. */
  swatch?: string;
};

export type CatalogGroup = {
  id: keyof Selection;
  label: string;
  blurb: string;
  /** False when the model cannot show the choice — the summary carries it instead. */
  exterior: boolean;
  options: CatalogOption[];
};

/** [PLACEHOLDER] Fictional list price for the fictional car. */
export const basePrice = 184_000;

export const groups: CatalogGroup[] = [
  {
    id: "paint",
    label: "Paint",
    blurb: "Four coats, hand-flatted between the last two.",
    exterior: true,
    options: [
      { id: "aerolite", label: "Aerolite", note: "Solid", price: 0, swatch: "#d3cab7" },
      { id: "basalt", label: "Basalt", note: "Metallic", price: 2_400, swatch: "#38383c" },
      { id: "copper", label: "Copper", note: "Metallic", price: 2_400, swatch: "#8f4523" },
      { id: "verdant", label: "Verdant", note: "Metallic", price: 2_400, swatch: "#26352e" },
      { id: "sand", label: "Sand", note: "Solid", price: 1_600, swatch: "#b09d83" },
    ],
  },
  {
    id: "wheels",
    label: "Wheels",
    blurb: "Forged centre, machined barrel, seven spokes.",
    exterior: true,
    options: [
      { id: "satin", label: "Satin", note: "Brushed", price: 0, swatch: "#d5d1c7" },
      { id: "polished", label: "Polished", note: "Bright", price: 3_200, swatch: "#f2efe6" },
    ],
  },
  {
    id: "interior",
    label: "Interior",
    blurb: "Full-grain hide, undyed thread.",
    exterior: false,
    options: [
      { id: "slate", label: "Slate", price: 0, swatch: "#3a3b3f" },
      { id: "saddle", label: "Saddle", price: 2_800, swatch: "#7a4a2c" },
      { id: "bone", label: "Bone", price: 2_800, swatch: "#d9d2c2" },
    ],
  },
];

export const defaults: Selection = {
  paint: "aerolite",
  wheels: "satin",
  interior: "slate",
};

function findOption(group: CatalogGroup, id: string): CatalogOption {
  return group.options.find((option) => option.id === id) ?? group.options[0];
}

/**
 * Turns raw URL parameters into a valid selection: anything unknown, missing or
 * the wrong shape falls back to that group's default, so a hand-edited URL can
 * never put the page into an undefined state.
 */
export function resolveSelection(
  params: Record<string, string | string[] | undefined>,
): Selection {
  const entries = groups.map((group) => {
    const raw = params[group.id];
    const value = typeof raw === "string" ? raw : undefined;
    const valid = value && group.options.some((option) => option.id === value);
    return [group.id, valid ? value : defaults[group.id]] as const;
  });

  return Object.fromEntries(entries) as Selection;
}

export type PricedItem = { group: string; label: string; price: number };

export type Pricing = { base: number; items: PricedItem[]; total: number };

/** Server-side money maths. The only place a total is produced. */
export function priceOf(selection: Selection): Pricing {
  const items = groups.map((group) => {
    const option = findOption(group, selection[group.id]);
    return { group: group.label, label: option.label, price: option.price };
  });

  return {
    base: basePrice,
    items,
    total: basePrice + items.reduce((sum, item) => sum + item.price, 0),
  };
}

/** Shared by the client when it rewrites the URL, so both sides agree on shape. */
export function toQuery(selection: Selection): string {
  return groups.map((group) => `${group.id}=${selection[group.id]}`).join("&");
}

const currency = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

export function formatPrice(amount: number): string {
  return currency.format(amount);
}
