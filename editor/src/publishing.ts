import { getStore, type Store } from "@netlify/blobs";
import { getSecret } from "astro:env/server";
import { blogStoreName, localBlogStore } from "../../src/data/blog-blobs";
import {
  isPostSlug, legacyPosts, listSlugs, publishedPrefix, publishedSource, toPost, unpublished,
} from "../../src/data/blog-store";

const draftPrefix = "drafts/";

export function publishingStore() {
  const local = localBlogStore(blogStoreName);
  if (local) return local;
  if (import.meta.env.DEV) throw new Error("Start the local Blobs preview before editing.");
  const siteID = getSecret("PUBLIC_SITE_ID");
  const token = getSecret("NETLIFY_AUTH_TOKEN");
  if (!siteID || !token) throw new Error("The publishing store is not configured.");
  return getStore({ name: blogStoreName, siteID, token, consistency: "strong" });
}

export function slugFromTitle(title: string) {
  return title.normalize("NFKD").toLowerCase().replace(/\p{Mark}/gu, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function editorPost(store: Store, slug: string) {
  const [draft, live] = await Promise.all([
    store.get(draftPrefix + slug, { type: "text" }),
    publishedSource(store, slug),
  ]);
  const published = toPost(slug, live);
  const post = toPost(slug, draft) ?? published;
  return post && { ...post, isPublished: !!published, hasDraft: !!draft };
}

export async function listEditorPosts(store: Store) {
  const [drafts, published] = await Promise.all([
    listSlugs(store, draftPrefix), listSlugs(store, publishedPrefix),
  ]);
  const slugs = new Set([...legacyPosts.keys(), ...drafts, ...published]);
  const entries = await Promise.all([...slugs].map((slug) => editorPost(store, slug)));
  return entries.filter((entry) => entry !== null);
}

export async function importLegacyPosts(store: Store) {
  const results = await Promise.all([...legacyPosts].map(([slug, source]) =>
    store.set(publishedPrefix + slug, source, { onlyIfNew: true }),
  ));
  return results.filter((result) => result.modified).length;
}

export async function saveDraft(store: Store, slug: string, source: string, creating: boolean) {
  const result = await store.set(draftPrefix + slug, source, creating ? { onlyIfNew: true } : undefined);
  return result.modified;
}

export async function publishDraft(store: Store, slug: string, source: string) {
  await store.set(publishedPrefix + slug, source);
  await store.delete(draftPrefix + slug);
}

export async function removePublication(store: Store, slug: string, keepDraft: boolean) {
  if (!isPostSlug(slug)) return;
  const live = await publishedSource(store, slug);
  if (keepDraft && live && live !== unpublished) {
    await store.set(draftPrefix + slug, live, { onlyIfNew: true });
  }
  if (legacyPosts.has(slug)) await store.set(publishedPrefix + slug, unpublished);
  else await store.delete(publishedPrefix + slug);
  if (!keepDraft) await store.delete(draftPrefix + slug);
}
