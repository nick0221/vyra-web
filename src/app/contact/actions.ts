"use server";

import { createMessage } from "@/lib/contact";

export type ContactFormState = {
  status: "idle" | "invalid" | "success";
  errors: Record<string, string>;
};

function text(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  return typeof value === "string" ? value : undefined;
}

export async function submitContact(
  _previous: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const result = await createMessage({
    name: text(formData, "name"),
    email: text(formData, "email"),
    message: text(formData, "message"),
  });

  if (!result.ok) {
    return { status: "invalid", errors: result.errors };
  }

  return { status: "success", errors: {} };
}