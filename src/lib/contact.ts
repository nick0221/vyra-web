import { z } from "zod";

import { createJsonStore } from "@/lib/json-store";

/**
 * Server-only contact handling. Mirrors `booking.ts`: validate, then store in the
 * demo JSON collection. No email is sent yet.
 */

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120, "That name is too long."),
  email: z.email("Please enter a valid email address.").max(200),
  message: z
    .string()
    .trim()
    .min(10, "A little more detail, please.")
    .max(2_000, "Please keep it under 2000 characters."),
});

export type ContactMessage = z.infer<typeof contactSchema> & {
  id: string;
  createdAt: string;
};

const store = createJsonStore<ContactMessage>("messages.json");

export function listMessages(): Promise<ContactMessage[]> {
  return store.list();
}

export async function createMessage(
  values: Record<string, unknown>,
): Promise<{ ok: true } | { ok: false; errors: Record<string, string> }> {
  const parsed = contactSchema.safeParse(values);

  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "form");
      errors[field] ??= issue.message;
    }
    return { ok: false, errors };
  }

  const message: ContactMessage = {
    ...parsed.data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  await store.prepend(message);

  // ponytail: no mail provider wired (no key, no domain). Logged, not sent.
  console.info(
    `[contact] ${message.email}\nName: ${message.name}\n${message.message}`,
  );

  return { ok: true };
}