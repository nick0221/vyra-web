/**
 * Fictional showrooms. Invented for the demo — no real address is represented.
 * The Showrooms page (M7) will read from here too.
 */
export type Showroom = {
  id: string;
  city: string;
  country: string;
  address: string;
};

export const showrooms: Showroom[] = [
  {
    id: "london",
    city: "London",
    country: "United Kingdom",
    address: "12 Drayton Yard, London",
  },
  {
    id: "zurich",
    city: "Zürich",
    country: "Switzerland",
    address: "Seefeldquai 40, Zürich",
  },
  {
    id: "milan",
    city: "Milan",
    country: "Italy",
    address: "Via Tortona 31, Milano",
  },
];

export const showroomIds = showrooms.map((showroom) => showroom.id) as [
  string,
  ...string[],
];

export function showroomName(id: string): string {
  return showrooms.find((showroom) => showroom.id === id)?.city ?? id;
}
