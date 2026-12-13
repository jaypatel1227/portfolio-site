import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { cacheBlogResponse, listPosts } from "../data/blog-store";
import { groupPostsByYear } from "../data/posts";
import { site } from "../data/site";

export const prerender = false;

export async function GET(context: APIContext) {
  if (!context.site) {
    throw new Error("Set `site` in astro.config.mjs so RSS links resolve.");
  }

  const years = groupPostsByYear(await listPosts());
  const response = await rss({
    title: `${site.name} · blog`,
    description: site.description,
    site: context.site,
    items: [...years.values()].flat().map(({ frontmatter, url, date }) => ({
      title: frontmatter.title,
      description: frontmatter.description,
      pubDate: date,
      link: url,
      categories: frontmatter.tags,
    })),
    customData: `<language>en-us</language><copyright>${site.copyright}</copyright>`,
  });
  cacheBlogResponse(response.headers);
  return response;
}
