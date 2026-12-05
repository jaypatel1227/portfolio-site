import type { PostFrontmatter } from "./site";

const byUrl = new Intl.Collator("en", { numeric: true });

export function groupPostsByYear(
  posts: { frontmatter: PostFrontmatter; url?: string }[],
) {
  const datedPosts = posts
    .flatMap(({ frontmatter, url }) =>
      url ? [{ frontmatter, url, date: new Date(frontmatter.pubDate) }] : [],
    )
    .sort((a, b) => b.date.getTime() - a.date.getTime() || byUrl.compare(b.url, a.url));

  const years = new Map<number, typeof datedPosts>();
  for (const post of datedPosts) {
    const year = post.date.getUTCFullYear();
    const entries = years.get(year);
    if (entries) entries.push(post);
    else years.set(year, [post]);
  }
  return years;
}
