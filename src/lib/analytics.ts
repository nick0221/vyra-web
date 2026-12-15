import { createJsonStore } from "@/lib/json-store";

/**
 * Self-hosted, cookieless page counts.
 *
 * Only the path and a timestamp are stored — no IP, no user id, no cookie. This is
 * deliberately dull: enough to answer "which pages get looked at", nothing that
 * would need a consent banner.
 */

export type PageView = { path: string; ts: string };

const store = createJsonStore<PageView>("events.json");

export function recordView(path: string): Promise<void> {
  return store.prepend({ path, ts: new Date().toISOString() });
}

export function listViews(): Promise<PageView[]> {
  return store.list();
}

/** Top paths over the last `days`, most viewed first. */
export function summariseViews(
  views: PageView[],
  days = 7,
): { path: string; count: number }[] {
  const since = Date.now() - days * 24 * 60 * 60 * 1000;
  const counts = new Map<string, number>();

  for (const view of views) {
    if (Date.parse(view.ts) < since) continue;
    counts.set(view.path, (counts.get(view.path) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count);
}