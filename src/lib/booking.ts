import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { z } from "zod";

import { priceOf, resolveSelection, formatPrice, type Selection, type Pricing } from "@/lib/catalog";
import { showroomIds, showroomName } from "@/lib/showrooms";

/**
 * Server-only booking logic. Nothing here may be imported from a client
 * component — it touches the filesystem.
 */

export const bookingSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "That name is too long."),
  email: z.email("Please enter a valid email address.").max(200),
  phone: z
    .string()
    .trim()
    .max(40, "That number is too long.")
    .optional()
    .transform((value) => value || undefined),
  showroomId: z.enum(showroomIds, "Please choose a showroom."),
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a date."),
  notes: z
    .string()
    .trim()
    .max(1000, "Please keep notes under 1000 characters.")
    .optional()
    .transform((value) => value || undefined),
});

export type BookingInput = z.infer<typeof bookingSchema>;

export type Booking = BookingInput & {
  id: string;
  /** Shown to the visitor; quoted on any follow-up. */
  reference: string;
  createdAt: string;
  /** Frozen copy of what was on screen, priced at submission time. */
  configuration: Selection;
  pricing: Pricing;
};

/* --------------------------------------------------------------------------
 * DEMO STORE — a single JSON file, no database.
 *
 * ponytail: single-process file store. Fine for a demo and for local review; it
 * is not safe across multiple server instances and it will not survive a
 * redeploy on a read-only filesystem (Vercel). Replace the three functions below
 * with Prisma models when a real database is chosen — the call sites do not
 * change.
 * ------------------------------------------------------------------------ */

const dataDir = path.join(process.cwd(), ".data");
const dataFile = path.join(dataDir, "bookings.json");

let queue: Promise<void> = Promise.resolve();

export async function listBookings(): Promise<Booking[]> {
  try {
    const raw = await readFile(dataFile, "utf8");
    return JSON.parse(raw) as Booking[];
  } catch {
    return [];
  }
}

function appendBooking(booking: Booking): Promise<void> {
  queue = queue.then(async () => {
    const all = await listBookings();
    all.unshift(booking);
    await mkdir(dataDir, { recursive: true });
    await writeFile(dataFile, JSON.stringify(all, null, 2), "utf8");
  });

  return queue;
}

function makeReference(): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-6);
  const salt = Math.floor(Math.random() * 36 ** 3)
    .toString(36)
    .toUpperCase()
    .padStart(3, "0");

  return `VELA-${stamp}-${salt}`;
}

/**
 * Validates raw form values, freezes the configuration as it stood on the server
 * (never trusting a price that arrived from the browser), and stores the result.
 */
export async function createBooking(
  values: Record<string, unknown>,
): Promise<{ ok: true; booking: Booking } | { ok: false; errors: Record<string, string> }> {
  const parsed = bookingSchema.safeParse(values);

  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "form");
      errors[field] ??= issue.message;
    }
    return { ok: false, errors };
  }

  const configuration = resolveSelection({
    paint: typeof values.paint === "string" ? values.paint : undefined,
    wheels: typeof values.wheels === "string" ? values.wheels : undefined,
    interior: typeof values.interior === "string" ? values.interior : undefined,
  });

  const booking: Booking = {
    ...parsed.data,
    id: crypto.randomUUID(),
    reference: makeReference(),
    createdAt: new Date().toISOString(),
    configuration,
    pricing: priceOf(configuration),
  };

  await appendBooking(booking);

  // ponytail: no email provider wired yet (no API key, no verified domain). The
  // confirmation is logged so the demo can be walked through end to end. Swap for
  // Resend once a key exists — see `emailPreview` below for the exact content.
  console.info(`[booking] ${booking.reference}\n${emailPreview(booking)}`);

  return { ok: true, booking };
}

/** Plain-text stand-in for the confirmation email. */
export function emailPreview(booking: Booking): string {
  return [
    `To: ${booking.email}`,
    `Subject: Your VYRA VELA viewing — ${booking.reference}`,
    "",
    `Thank you, ${booking.fullName}.`,
    "",
    "We have your request for a private viewing:",
    `  Reference:  ${booking.reference}`,
    `  Showroom:   ${showroomName(booking.showroomId)}`,
    `  Preferred:  ${booking.preferredDate}`,
    "",
    "Your specification:",
    ...booking.pricing.items.map(
      (item) => `  ${item.group}: ${item.label}`,
    ),
    `  Total: ${formatPrice(booking.pricing.total)}`,
    "",
    "A specialist will confirm the appointment within one working day.",
  ].join("\n");
}
