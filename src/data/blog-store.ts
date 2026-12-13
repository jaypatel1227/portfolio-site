import { getStore, type Store } from "@netlify/blobs";
import { blogStoreName, localBlogStore } from "./blog-blobs";
import { parsePost } from "./blog-markdown";

export const publishedPrefix = "posts/";
export const unpublished = "unpublished";
export const legacyPosts = new Map(Object.entries(
  import.meta.glob<string>("./legacy-posts/*.md", { eager: true, query: "?raw", import: "default" }),
).map(([file, source]) => [file.slice("./legacy-posts/".length, -3), source]));

function publicStore() {
  return localBlogStore(blogStoreName) ?? getStore({ name: blogStoreName, consistency: "strong" });
}

export function isPostSlug(slug: string) {
  return slug.length <= 100 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export function toPost(slug: string, source: string | null) {
  if (!source || source === unpublished) return null;
  return { slug, url: `/posts/${slug}`, ...parsePost(source) };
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

export function publishedSource(store: Store, slug: string) {
  return store.get(publishedPrefix + slug, { type: "text" })
    .then((source) => source ?? legacyPosts.get(slug) ?? null);
}

export async function listPosts(store = publicStore()) {
  const slugs = new Set([...legacyPosts.keys(), ...await listSlugs(store, publishedPrefix)]);
  const entries = await Promise.all([...slugs].map(async (slug) =>
    toPost(slug, await publishedSource(store, slug)),
  ));
  return entries.filter((post) => post !== null);
}

export async function getPost(slug: string) {
  return isPostSlug(slug) ? toPost(slug, await publishedSource(publicStore(), slug)) : null;
}

export function cacheBlogResponse(headers: Headers) {
  headers.set("Cache-Control", "public, max-age=0, must-revalidate");
  headers.set("Netlify-CDN-Cache-Control", "public, s-maxage=30, stale-while-revalidate=15");
}
