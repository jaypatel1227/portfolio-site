import { getStore, type Store } from "@netlify/blobs";
import { getSecret } from "astro:env/server";
import { blogStoreName, localBlogStore } from "../../src/data/blog-blobs";
import { legacyPosts, listSlugs, storedRevision, toPost } from "../../src/data/blog-store";
import { publishedPrefix, writeRevision } from "../../src/data/blog-revision";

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
  const { draft, live, version } = await storedRevision(store, slug);
  const published = toPost(slug, live);
  const post = toPost(slug, draft, true) ?? published;
  return post && { ...post, version, isPublished: !!published, hasDraft: !!draft };
}

export async function listEditorPosts(store: Store) {
  const slugs = new Set([...legacyPosts.keys(), ...await listSlugs(store, publishedPrefix)]);
  const entries = await Promise.all([...slugs].map((slug) => editorPost(store, slug)));
  return entries.filter((entry) => entry !== null);
}

export async function importLegacyPosts(store: Store) {
  const results = await Promise.all([...legacyPosts].map(([slug, source]) =>
    store.set(publishedPrefix + slug, source, { onlyIfNew: true }),
  ));
  return results.filter((result) => result.modified).length;
}

export function changePost(store: Store, slug: string, version: string, action: Parameters<typeof writeRevision>[4]) {
  return writeRevision(store, slug, legacyPosts.get(slug) ?? null, version, action);
}
