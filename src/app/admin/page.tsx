import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { listViews, summariseViews } from "@/lib/analytics";
import { listBookings } from "@/lib/booking";
import { formatPrice } from "@/lib/catalog";
import { listMessages } from "@/lib/contact";
import { showroomName } from "@/lib/showrooms";

export const metadata: Metadata = {
  title: "Bookings",
  robots: { index: false, follow: false },
};

/**
 * Internal inbox: bookings, contact messages and page counts.
 *
 * Gated by `ADMIN_TOKEN`, not by a login: good enough to keep a demo link from
 * being public, not good enough to be an admin surface. Auth.js replaces this at
 * M8, at which point the token disappears.
 *
 * opt-out of instant navigation: the whole page is a per-request read with no
 * static shell worth prerendering.
 */
export const instant = false;

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const token = process.env.ADMIN_TOKEN;
  const provided = (await searchParams).token;

  if (!token || provided !== token) {
    notFound();
  }

  const [bookings, messages, views] = await Promise.all([
    listBookings(),
    listMessages(),
    listViews(),
  ]);
  const topPaths = summariseViews(views).slice(0, 6);

  return (
    <section className="mx-auto w-full max-w-[1440px] px-6 pt-28 pb-24 md:px-10 lg:px-16 lg:pt-32">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="font-display text-display-md leading-[1] tracking-[-0.02em]">
          Booking requests
        </h1>
        <p className="label text-ash">
          {bookings.length} {bookings.length === 1 ? "request" : "requests"}
        </p>
      </div>

      {bookings.length === 0 ? (
        <p className="label border-hairline mt-10 border-t pt-6 text-ash/60">
          Nothing yet. Requests raised on /book appear here.
        </p>
      ) : (
        <ul className="mt-10">
          {bookings.map((booking) => (
            <li key={booking.id} className="border-hairline border-t py-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <span className="spec-figure text-sm text-bone">{booking.reference}</span>
                <span className="label text-ash/60">{booking.createdAt}</span>
              </div>

              <dl className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="label text-ash/60">Name</dt>
                  <dd className="mt-1 text-sm text-bone">{booking.fullName}</dd>
                </div>
                <div>
                  <dt className="label text-ash/60">Email</dt>
                  <dd className="mt-1 text-sm text-bone">{booking.email}</dd>
                </div>
                <div>
                  <dt className="label text-ash/60">Showroom · date</dt>
                  <dd className="mt-1 text-sm text-bone">
                    {showroomName(booking.showroomId)} · {booking.preferredDate}
                  </dd>
                </div>
                <div>
                  <dt className="label text-ash/60">Total</dt>
                  <dd className="spec-figure mt-1 text-sm text-bone">
                    {formatPrice(booking.pricing.total)}
                  </dd>
                </div>
              </dl>

              <p className="label mt-4 text-ash">
                {booking.pricing.items
                  .map((item) => `${item.group}: ${item.label}`)
                  .join(" · ")}
              </p>

              {booking.notes && (
                <p className="mt-4 max-w-[70ch] text-sm leading-relaxed text-ash">
                  {booking.notes}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-20 grid gap-14 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl tracking-[-0.01em]">Messages</h2>
            <p className="label text-ash">{messages.length}</p>
          </div>

          {messages.length === 0 ? (
            <p className="label border-hairline mt-6 border-t pt-6 text-ash/60">
              Nothing yet. Messages sent on /contact appear here.
            </p>
          ) : (
            <ul>
              {messages.map((message) => (
                <li key={message.id} className="border-hairline border-t py-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <span className="text-sm text-bone">{message.name}</span>
                    <span className="label text-ash/60">{message.createdAt}</span>
                  </div>
                  <p className="label mt-2 text-ash">{message.email}</p>
                  <p className="mt-3 max-w-[70ch] text-sm leading-relaxed text-ash">
                    {message.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="lg:col-span-4 lg:col-start-9">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl tracking-[-0.01em]">Views · 7d</h2>
            <p className="label text-ash">{views.length}</p>
          </div>

          {topPaths.length === 0 ? (
            <p className="label border-hairline mt-6 border-t pt-6 text-ash/60">
              No page views recorded yet.
            </p>
          ) : (
            <dl className="border-hairline mt-6 border-t">
              {topPaths.map((row) => (
                <div
                  key={row.path}
                  className="border-hairline flex items-baseline justify-between gap-6 border-b py-3"
                >
                  <dt className="spec-figure text-sm text-ash">{row.path}</dt>
                  <dd className="spec-figure text-sm text-bone">{row.count}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      </div>
    </section>
  );
}
