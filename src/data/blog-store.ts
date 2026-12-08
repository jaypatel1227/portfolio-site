import { getStore } from "@netlify/blobs";
import { parsePost } from "./blog-markdown";

const prefix = "posts/";
const seedMarker = "legacy-import-v1";
const deleted = "deleted";
const legacyPosts = new Map(Object.entries(
  import.meta.glob<string>("./legacy-posts/*.md", { eager: true, query: "?raw", import: "default" }),
).map(([file, source]) => [file.slice("./legacy-posts/".length, -3), source]));

function store() {
  return getStore({ name: "blog", consistency: "strong" });
}

export function isPostSlug(slug: string) {
  return slug.length <= 100 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export function slugFromTitle(title: string) {
  return title.normalize("NFKD").toLowerCase().replace(/\p{Mark}/gu, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function toPost(slug: string, source: string | null) {
  const contents = source ?? legacyPosts.get(slug);
  if (!contents || contents === deleted) return null;
  return { slug, url: `/posts/${slug}`, ...parsePost(contents) };
}

export async function listPosts() {
  const posts = store();
  const slugs = new Set(legacyPosts.keys());
  for await (const { blobs } of posts.list({ prefix, paginate: true })) {
    for (const { key } of blobs) {
      const slug = key.slice(prefix.length);
      if (isPostSlug(slug)) slugs.add(slug);
    }
  }
  const entries = await Promise.all([...slugs].map(async (slug) =>
    toPost(slug, await posts.get(prefix + slug, { type: "text" })),
  ));
  return entries.filter((post) => post !== null);
}

export async function getPost(slug: string) {
  return isPostSlug(slug) ? toPost(slug, await store().get(prefix + slug, { type: "text" })) : null;
}

export async function importLegacyPosts() {
  const posts = store();
  if (await posts.get(seedMarker, { type: "text" })) return;
  await Promise.all([...legacyPosts].map(([slug, source]) =>
    posts.set(prefix + slug, source, { onlyIfNew: true }),
  ));
  await posts.set(seedMarker, "1", { onlyIfNew: true });
}

export async function savePost(slug: string, source: string, creating: boolean) {
  if (!isPostSlug(slug)) return false;
  const result = await store().set(prefix + slug, source, creating ? { onlyIfNew: true } : undefined);
  return result.modified;
}

export async function deletePost(slug: string) {
  if (!isPostSlug(slug)) return;
  if (legacyPosts.has(slug)) {
    await store().set(prefix + slug, deleted);
  } else {
    await store().delete(prefix + slug);
  }
}

export function cacheBlogResponse(headers: Headers) {
  headers.set("Cache-Control", "public, max-age=0, must-revalidate");
  headers.set("Netlify-CDN-Cache-Control", "public, s-maxage=30, stale-while-revalidate=15");
}
