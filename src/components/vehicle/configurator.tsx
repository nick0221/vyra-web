"use client";

import { usePathname, useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";

import { VehicleViewer } from "@/components/three/vehicle-viewer";
import {
  formatPrice,
  groups,
  toQuery,
  type Pricing,
  type Selection,
} from "@/lib/catalog";
import { cn } from "@/lib/cn";

/**
 * The configurator.
 *
 * The URL is the state. Choosing an option rewrites `/configure?paint=…&wheels=…
 * &interior=…`, and the server recomputes the price on the way back, so the
 * figure a visitor reads is never the browser's arithmetic. `useOptimistic` is
 * only there to make the radio, the model and the summary respond on the same
 * frame as the click — the numbers themselves still come from the server.
 *
 * Options are native radio groups: arrow-key navigation, a shared name per
 * group, and a working form-less flow all come for free.
 */
export function Configurator({
  selection,
  pricing,
}: {
  selection: Selection;
  pricing: Pricing;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(selection);

  const choose = (group: keyof Selection, value: string) => {
    const next = { ...optimistic, [group]: value };

    startTransition(() => {
      setOptimistic(next);
      router.replace(`${pathname}?${toQuery(next)}`, { scroll: false });
    });
  };

  return (
    <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-7">
        <div className="lg:sticky lg:top-24">
          <div className="relative aspect-[4/3] w-full lg:aspect-[16/11]">
            <VehicleViewer
              paintName={optimistic.paint}
              wheelFinish={optimistic.wheels}
            />
          </div>
          <p className="label mt-4 text-ash/60">
            Drag to rotate · exterior view only
          </p>
        </div>
      </div>

      <div className="lg:col-span-5">
        <div
          className={cn(
            "border-hairline border-t pt-6 transition-opacity",
            pending && "opacity-60",
          )}
          aria-live="polite"
        >
          <div className="flex items-baseline justify-between gap-6">
            <span className="label text-ash">Total as specified</span>
            <span className="spec-figure text-2xl text-bone">
              {formatPrice(pricing.total)}
            </span>
          </div>

          <dl className="mt-6 space-y-2">
            <div className="flex items-baseline justify-between gap-6">
              <dt className="label text-ash/60">Base</dt>
              <dd className="spec-figure text-sm text-ash">
                {formatPrice(pricing.base)}
              </dd>
            </div>
            {pricing.items.map((item) => (
              <div
                key={item.group}
                className="flex items-baseline justify-between gap-6"
              >
                <dt className="label text-ash/60">
                  {item.group} · {item.label}
                </dt>
                <dd className="spec-figure text-sm text-ash">
                  {item.price === 0 ? "Included" : `+ ${formatPrice(item.price)}`}
                </dd>
              </div>
            ))}
          </dl>

          <p className="label mt-5 text-ash/50">
            Indicative · excludes taxes and delivery
          </p>
        </div>

        <div className="mt-12 space-y-10">
          {groups.map((group) => (
            <fieldset key={group.id}>
              <legend className="label w-full border-hairline border-t pt-6 text-bone">
                {group.label}
              </legend>
              <p className="mt-3 max-w-[40ch] text-sm leading-relaxed text-ash/70">
                {group.blurb}
                {!group.exterior && " Carried in the specification; not shown on the model."}
              </p>

              <div className="mt-5">
                {group.options.map((option) => {
                  const checked = optimistic[group.id] === option.id;

                  return (
                    <label
                      key={option.id}
                      className="group flex cursor-pointer items-center gap-4 border-hairline border-b py-3"
                    >
                      <input
                        type="radio"
                        name={group.id}
                        value={option.id}
                        checked={checked}
                        onChange={() => choose(group.id, option.id)}
                        className="sr-only"
                      />

                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-5 w-5 shrink-0 border transition-colors",
                          checked
                            ? "border-copper-bright"
                            : "border-hairline-strong group-hover:border-ash",
                        )}
                        style={option.swatch ? { backgroundColor: option.swatch } : undefined}
                      />

                      <span
                        className={cn(
                          "label flex-1 transition-colors",
                          checked ? "text-bone" : "text-ash group-hover:text-bone",
                        )}
                      >
                        {option.label}
                        {option.note && (
                          <span className="ml-2 text-ash/50">{option.note}</span>
                        )}
                      </span>

                      <span className="spec-figure text-xs text-ash">
                        {option.price === 0
                          ? "Included"
                          : `+ ${formatPrice(option.price)}`}
                      </span>

                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-1.5 w-1.5 shrink-0 rounded-full transition-colors",
                          checked ? "bg-copper-bright" : "bg-transparent",
                        )}
                      />
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>
      </div>
    </div>
  );
}
