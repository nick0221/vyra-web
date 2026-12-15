"use server";

import { createBooking } from "@/lib/booking";
import { showroomName } from "@/lib/showrooms";

export type BookingFormState = {
  status: "idle" | "invalid" | "success";
  /** Field name → first message. Empty when valid. */
  errors: Record<string, string>;
  reference?: string;
  showroom?: string;
  date?: string;
};

function text(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  return typeof value === "string" ? value : undefined;
}

export async function submitBooking(
  _previous: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const result = await createBooking({
    fullName: text(formData, "fullName"),
    email: text(formData, "email"),
    phone: text(formData, "phone"),
    showroomId: text(formData, "showroomId"),
    preferredDate: text(formData, "preferredDate"),
    notes: text(formData, "notes"),
    paint: text(formData, "paint"),
    wheels: text(formData, "wheels"),
    interior: text(formData, "interior"),
  });

  if (!result.ok) {
    return { status: "invalid", errors: result.errors };
  }

  return {
    status: "success",
    errors: {},
    reference: result.booking.reference,
    showroom: showroomName(result.booking.showroomId),
    date: result.booking.preferredDate,
  };
}
