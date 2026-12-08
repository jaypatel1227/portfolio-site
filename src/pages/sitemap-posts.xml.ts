import type { APIRoute } from "astro";
import { cacheBlogResponse, listPosts } from "../data/blog-store";
import { site, toIsoDate } from "../data/site";

export const prerender = false;

export const GET: APIRoute = async () => {
  const posts = await listPosts();
  const entries = posts.map(({ frontmatter, url }) =>
    `<url><loc>${new URL(url, site.url).href}</loc><lastmod>${toIsoDate(frontmatter.updatedDate ?? frontmatter.pubDate)}</lastmod></url>`,
  ).join("");
  const headers = new Headers({ "Content-Type": "application/xml; charset=utf-8" });
  cacheBlogResponse(headers);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`,
    { headers },
  );
};
