import { getStore, type Store } from "@netlify/blobs";
import { blogStoreName, localBlogStore } from "./blog-blobs";
import { parsePost, parsePublishedPost } from "./blog-markdown";
import { publishedPrefix, readRevision } from "./blog-revision";

export const legacyPosts = new Map(Object.entries(
  import.meta.glob<string>("./legacy-posts/*.md", { eager: true, query: "?raw", import: "default" }),
).map(([file, source]) => [file.slice("./legacy-posts/".length, -3), source]));

function publicStore() {
  return localBlogStore(blogStoreName) ?? getStore({ name: blogStoreName, consistency: "strong" });
}

export function isPostSlug(slug: string) {
  return slug.length <= 100 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export function toPost(slug: string, source: string | null, draft = false) {
  if (!source) return null;
  const post = draft ? parsePost(source, true) : parsePublishedPost(slug, source);
  return post && { slug, url: `/posts/${slug}`, ...post };
}

export async function listSlugs(store: Store, prefix: string) {
  const slugs: string[] = [];
  for await (const { blobs } of store.list({ prefix, paginate: true })) {
    for (const { key } of blobs) {
      const slug = key.slice(prefix.length);
      if (isPostSlug(slug)) slugs.push(slug);
    }
  }
  return slugs;
}

export async function storedRevision(store: Store, slug: string) {
  const source = await store.get(publishedPrefix + slug, { type: "text" });
  try {
    return readRevision(source, legacyPosts.get(slug) ?? null);
  } catch {
    console.warn(`Skipping malformed blog revision: ${slug}`);
    return readRevision(null, null);
  }
}

export async function listPosts(store = publicStore()) {
  const slugs = new Set([...legacyPosts.keys(), ...await listSlugs(store, publishedPrefix)]);
  const entries = await Promise.all([...slugs].map(async (slug) =>
    toPost(slug, (await storedRevision(store, slug)).live),
  ));
  return entries.filter((post) => post !== null);
}

export async function getPost(slug: string) {
  return isPostSlug(slug) ? toPost(slug, (await storedRevision(publicStore(), slug)).live) : null;
}

export function cacheBlogResponse(headers: Headers) {
  headers.set("Cache-Control", "public, max-age=0, must-revalidate");
  headers.set("Netlify-CDN-Cache-Control", "public, s-maxage=30, stale-while-revalidate=15");
}
