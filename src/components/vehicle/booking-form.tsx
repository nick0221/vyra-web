"use client";

import Link from "next/link";
import { useActionState } from "react";

import { submitBooking, type BookingFormState } from "@/app/book/actions";
import { Button, buttonStyles } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/field";
import { groups, formatPrice, type Pricing, type Selection } from "@/lib/catalog";
import { showrooms } from "@/lib/showrooms";

/** Must live on the client: `"use server"` modules may only export async functions. */
const initialBookingState: BookingFormState = { status: "idle", errors: {} };

/**
 * Booking form.
 *
 * Everything is validated again on the server, and the price attached to the
 * booking is the server's own — the hidden fields carry only option *ids*.
 */
export function BookingForm({
  selection,
  pricing,
  minDate,
  defaultShowroom,
}: {
  selection: Selection;
  pricing: Pricing;
  minDate: string;
  defaultShowroom?: string;
}) {
  const [state, formAction, pending] = useActionState(submitBooking, initialBookingState);

  if (state.status === "success") {
    return (
      <div aria-live="polite" className="border-hairline border-t pt-8">
        <p className="label text-copper-bright">Request received</p>
        <h2 className="mt-6 max-w-[20ch] font-display text-display-md leading-[1] tracking-[-0.02em]">
          Thank you — we have it.
        </h2>
        <p className="mt-6 max-w-[44ch] text-base leading-relaxed text-ash">
          A specialist will confirm your appointment within one working day. Quote the
          reference below if you get in touch sooner.
        </p>

        <dl className="mt-8 max-w-[36ch] space-y-3">
          <div className="flex items-baseline justify-between gap-6 border-hairline border-b pb-3">
            <dt className="label text-ash/60">Reference</dt>
            <dd className="spec-figure text-sm text-bone">{state.reference}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-6 border-hairline border-b pb-3">
            <dt className="label text-ash/60">Showroom</dt>
            <dd className="spec-figure text-sm text-bone">{state.showroom}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-6 border-hairline border-b pb-3">
            <dt className="label text-ash/60">Preferred date</dt>
            <dd className="spec-figure text-sm text-bone">{state.date}</dd>
          </div>
        </dl>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/configure" className={buttonStyles("quiet")}>
            Adjust the specification
          </Link>
          <Link href="/" className={buttonStyles("ghost")}>
            Back to VELA
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="border-hairline border-t pt-8" noValidate>
      <input type="hidden" name="paint" value={selection.paint} />
      <input type="hidden" name="wheels" value={selection.wheels} />
      <input type="hidden" name="interior" value={selection.interior} />

      <div className="grid gap-8">
        <Input
          label="Full name"
          name="fullName"
          autoComplete="name"
          required
          error={state.errors.fullName}
        />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          error={state.errors.email}
        />
        <Input
          label="Phone · optional"
          name="phone"
          type="tel"
          autoComplete="tel"
          error={state.errors.phone}
        />
        <Select
          label="Showroom"
          name="showroomId"
          defaultValue={defaultShowroom ?? showrooms[0]?.id}
          error={state.errors.showroomId}
        >
          {showrooms.map((showroom) => (
            <option key={showroom.id} value={showroom.id}>
              {showroom.city} · {showroom.country}
            </option>
          ))}
        </Select>
        <Input
          label="Preferred date"
          name="preferredDate"
          type="date"
          min={minDate}
          required
          error={state.errors.preferredDate}
        />
        <Textarea
          label="Anything we should know · optional"
          name="notes"
          rows={4}
          error={state.errors.notes}
        />
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-6">
        <Button type="submit" disabled={pending}>
          {pending ? "Sending…" : "Request a viewing"}
        </Button>
        <p className="label max-w-[24ch] text-ash/60">
          Indicative {formatPrice(pricing.total)} · not an offer
        </p>
      </div>

      {state.status === "invalid" && (
        <p role="alert" className="label mt-6 text-copper-bright">
          Please check the highlighted fields.
        </p>
      )}
    </form>
  );
}

/** Read-only view of the specification being booked. */
export function SpecificationSummary({
  selection,
  pricing,
}: {
  selection: Selection;
  pricing: Pricing;
}) {
  return (
    <div className="border-hairline border-t pt-6">
      <p className="label text-ash">Your specification</p>

      <dl className="mt-5 space-y-2">
        {groups.map((group) => {
          const option = group.options.find((item) => item.id === selection[group.id]);
          return (
            <div key={group.id} className="flex items-baseline justify-between gap-6">
              <dt className="label text-ash/60">{group.label}</dt>
              <dd className="spec-figure text-sm text-ash">{option?.label}</dd>
            </div>
          );
        })}
      </dl>

      <div className="mt-5 flex items-baseline justify-between gap-6 border-hairline border-t pt-5">
        <span className="label text-ash">Total as specified</span>
        <span className="spec-figure text-xl text-bone">{formatPrice(pricing.total)}</span>
      </div>

      <Link href="/configure" className={buttonStyles("ghost", "mt-6")}>
        Adjust the specification
      </Link>
    </div>
  );
}
