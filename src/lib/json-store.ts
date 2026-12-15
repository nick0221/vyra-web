import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Tiny JSON-file collection used by the demo store.
 *
 * ponytail: single-process file store — fine for a demo and local review, not
 * safe across multiple server instances, and not durable on a read-only
 * filesystem. Swapping this for Prisma is the only change a real database needs.
 *
 * Writes are serialised through `queue` so two near-simultaneous submits cannot
 * read the same file and clobber one another.
 */

const dataDir = path.join(process.cwd(), ".data");

export function createJsonStore<T>(fileName: string) {
  const file = path.join(dataDir, fileName);
  let queue: Promise<void> = Promise.resolve();

  async function list(): Promise<T[]> {
    try {
      return JSON.parse(await readFile(file, "utf8")) as T[];
    } catch {
      return [];
    }
  }

  /** Newest first. */
  function prepend(item: T): Promise<void> {
    queue = queue.then(async () => {
      const all = await list();
      all.unshift(item);
      await mkdir(dataDir, { recursive: true });
      await writeFile(file, JSON.stringify(all, null, 2), "utf8");
    });

    return queue;
  }

  return { list, prepend };
}