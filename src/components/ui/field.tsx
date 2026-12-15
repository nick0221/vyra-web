"use client";

import { useId, type ComponentProps, type ReactNode } from "react";

import { cn } from "@/lib/cn";

/** Underline-only control: the hairline is the whole box. */
const control =
  "w-full border-0 border-b border-hairline bg-transparent px-0 py-3 text-base text-bone transition-colors placeholder:text-ash/60 focus:border-bone focus:outline-none";

type FieldMeta = {
  label: string;
  hint?: string;
  error?: string;
};

/**
 * Ids are derived from `useId` unless the caller supplies one, so label,
 * hint and error stay wired without the caller repeating three attributes.
 */
function describedBy(hintId?: string, errorId?: string) {
  return [hintId, errorId].filter(Boolean).join(" ") || undefined;
}

export function Input({
  label,
  hint,
  error,
  id,
  className,
  ...props
}: ComponentProps<"input"> & FieldMeta) {
  const auto = useId();
  const fieldId = id ?? auto;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={fieldId} className="label text-ash">
        {label}
      </label>
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(hintId, errorId)}
        className={cn(control, error && "border-copper-bright", className)}
        {...props}
      />
      {hint && (
        <p id={hintId} className="text-sm text-ash">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-copper-bright">
          {error}
        </p>
      )}
    </div>
  );
}

export function Textarea({
  label,
  hint,
  error,
  id,
  className,
  rows = 4,
  ...props
}: ComponentProps<"textarea"> & FieldMeta) {
  const auto = useId();
  const fieldId = id ?? auto;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={fieldId} className="label text-ash">
        {label}
      </label>
      <textarea
        id={fieldId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(hintId, errorId)}
        className={cn(control, "resize-y", error && "border-copper-bright", className)}
        {...props}
      />
      {hint && (
        <p id={hintId} className="text-sm text-ash">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-copper-bright">
          {error}
        </p>
      )}
    </div>
  );
}

export function Select({
  label,
  hint,
  error,
  id,
  className,
  children,
  ...props
}: ComponentProps<"select"> & FieldMeta) {
  const auto = useId();
  const fieldId = id ?? auto;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={fieldId} className="label text-ash">
        {label}
      </label>
      <select
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(hintId, errorId)}
        className={cn(control, "cursor-pointer", error && "border-copper-bright", className)}
        {...props}
      >
        {children}
      </select>
      {hint && (
        <p id={hintId} className="text-sm text-ash">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-copper-bright">
          {error}
        </p>
      )}
    </div>
  );
}

/** Fieldset-style group for controls that are not single text inputs. */export function FieldGroup({
  legend,
  hint,
  children,
}: {
  legend: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="label mb-1 text-ash">{legend}</legend>
      {children}
      {hint && <p className="text-sm text-ash">{hint}</p>}
    </fieldset>
  );
}
