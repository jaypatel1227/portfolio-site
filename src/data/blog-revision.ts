import { randomUUID } from "node:crypto";
import type { Store } from "@netlify/blobs";

export const publishedPrefix = "posts/";
export const unpublished = "unpublished";
export const initialVersion = "initial";

type Revision = { version: string; live: string | null; draft: string | null };
type Action =
  | { kind: "draft" | "publish"; source: string }
  | { kind: "discard" | "unpublish" | "delete" };

export function readRevision(source: string | null, legacy: string | null): Revision {
  if (source?.startsWith("{")) {
    const revision = JSON.parse(source) as Partial<Revision>;
    if (typeof revision.version !== "string" || !(revision.live === null || typeof revision.live === "string")
      || !(revision.draft === null || typeof revision.draft === "string")) throw new Error("Invalid post revision");
    return { version: revision.version, live: revision.live, draft: revision.draft };
  }
  return { version: initialVersion, live: source === unpublished ? null : source ?? legacy, draft: null };
}

export async function writeRevision(
  store: Pick<Store, "getWithMetadata" | "set">, slug: string, legacy: string | null,
  expectedVersion: string, action: Action,
) {
  const key = publishedPrefix + slug;
  const blob = await store.getWithMetadata(key, { type: "text" });
  const previous = readRevision(blob?.data ?? null, legacy);
  if (previous.version !== expectedVersion || (blob && !blob.etag)) return false;
  const next: Revision = { ...previous, version: randomUUID() };
  switch (action.kind) {
    case "draft": next.draft = action.source; break;
    case "publish": next.live = action.source; next.draft = null; break;
    case "discard": next.draft = null; break;
    case "unpublish": next.draft ??= next.live; next.live = null; break;
    case "delete": next.live = null; next.draft = null; break;
  }
  const result = await store.set(key, JSON.stringify(next),
    blob ? { onlyIfMatch: blob.etag } : { onlyIfNew: true });
  return result.modified;
}
