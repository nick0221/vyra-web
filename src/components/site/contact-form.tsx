"use client";

import { useActionState } from "react";

import { submitContact, type ContactFormState } from "@/app/contact/actions";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/field";

const initial: ContactFormState = { status: "idle", errors: {} };

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContact, initial);

  if (state.status === "success") {
    return (
      <div aria-live="polite" className="border-hairline border-t pt-8">
        <p className="label text-copper-bright">Message sent</p>
        <p className="mt-6 max-w-[42ch] text-base leading-relaxed text-ash">
          Thank you. A specialist reads these directly and will reply to the address you
          gave.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="border-hairline border-t pt-8" noValidate>
      <div className="grid gap-8">
        <Input
          label="Name"
          name="name"
          autoComplete="name"
          required
          error={state.errors.name}
        />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          error={state.errors.email}
        />
        <Textarea
          label="Message"
          name="message"
          rows={6}
          required
          error={state.errors.message}
        />
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-6">
        <Button type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send message"}
        </Button>
      </div>

      {state.status === "invalid" && (
        <p role="alert" className="label mt-6 text-copper-bright">
          Please check the highlighted fields.
        </p>
      )}
    </form>
  );
}