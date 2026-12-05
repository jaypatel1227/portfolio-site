import type { PostFrontmatter } from "./site";

const byUrl = new Intl.Collator("en", { numeric: true });
const effortRank = { high: 3, medium: 2, low: 1 } as const;

export function isPostEffort(value: string | null | undefined): value is keyof typeof effortRank {
  return value === "high" || value === "medium" || value === "low";
}

type ArchivePost = { frontmatter: PostFrontmatter; url: string; date: Date };

function compareNewest(a: ArchivePost, b: ArchivePost) {
  return b.date.getTime() - a.date.getTime() || byUrl.compare(b.url, a.url);
}

export function filterArchivePosts<T extends ArchivePost>(
  posts: T[],
  { sort, effort, tag, search }: {
    sort: "newest" | "effort";
    effort?: PostFrontmatter["effort"];
    tag?: string;
    search?: string;
  },
) {
  const terms = search?.toLowerCase().trim().split(/\s+/).filter(Boolean) ?? [];
  return posts.filter(({ frontmatter }) => {
    const { title, description, tags = [] } = frontmatter;
    if (effort && frontmatter.effort !== effort) return false;
    if (tag && !tags.includes(tag)) return false;
    if (terms.length === 0) return true;
    const text = [title, description, ...tags].join(" ").toLowerCase();
    return terms.every((term) => text.includes(term));
  }).sort((a, b) => {
    if (sort === "effort") {
      const rank = ({ frontmatter }: ArchivePost) =>
        frontmatter.effort ? effortRank[frontmatter.effort] : 0;
      return rank(b) - rank(a) || compareNewest(a, b);
    }
    return compareNewest(a, b);
  });
}

export function groupPostsByYear(
  posts: { frontmatter: PostFrontmatter; url?: string }[],
  limit?: number,
) {
  const datedPosts = posts
    .flatMap(({ frontmatter, url }) =>
      url ? [{ frontmatter, url, date: new Date(frontmatter.pubDate) }] : [],
    )
    .sort(compareNewest)
    .slice(0, limit);

  const years = new Map<number, typeof datedPosts>();
  for (const post of datedPosts) {
    const year = post.date.getUTCFullYear();
    const entries = years.get(year);
    if (entries) entries.push(post);
    else years.set(year, [post]);
  }
  return years;
}
