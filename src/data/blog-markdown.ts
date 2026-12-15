import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import remarkRehype from "remark-rehype";
import { markdownToMdast } from "satteri";
import { unified } from "unified";
import { parse, stringify } from "yaml";
import { isHumanRating } from "./posts";
import type { PostFrontmatter } from "./site";

const markdownPipeline = unified()
  .use(remarkRehype, { allowDangerousHtml: true, clobberPrefix: "" })
  .use(rehypeRaw)
  .use(rehypeSanitize, {
    ...defaultSchema,
    attributes: {
      ...defaultSchema.attributes,
      img: [...(defaultSchema.attributes?.img ?? []), ["className", "post-art-float"], ["loading", "lazy"]],
      h2: [...(defaultSchema.attributes?.h2 ?? []), ["className", "sr-only"]],
    },
  })
  .use(rehypeStringify);

export async function renderMarkdown(markdown: string) {
  const ids = new Map<string, number>();
  const source = markdownToMdast(markdown, {
    features: { gfm: true, smartPunctuation: true },
  });
  if (source.type !== "root") throw new Error("Expected Markdown root");
  const tree = await markdownPipeline.run(source);
  return markdownPipeline.stringify(tree)
    .replace(/<(h[2-6])>([\s\S]*?)<\/\1>/g, (whole: string, tag: string, content: string) => {
      const slug = content.replace(/<[^>]+>/g, "").replace(/&[a-z#\d]+;/gi, " ")
        .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
      if (!slug) return whole;
      const count = (ids.get(slug) ?? 0) + 1;
      ids.set(slug, count);
      const id = `post-section-${slug}${count > 1 ? `-${count}` : ""}`;
      return `<${tag} id="${id}">${content} <a class="section-link" href="#${id}" aria-label="Link to this section">#</a></${tag}>`;
    })
    .replace(/href="#(fn(?:ref)?-[^"]+)"([^>]*\bdata-footnote-(?:ref|backref)=)/g, 'href="#user-content-$1"$2')
    .replace(/<pre>/g, '<pre tabindex="0">')
    .replace(/<table>/g, '<div class="table-scroll" tabindex="0" role="region" aria-label="Table"><table>')
    .replace(/<\/table>/g, "</table></div>");
}

export function parsePublishedPost(slug: string, source: string) {
  try {
    return parsePost(source);
  } catch {
    console.warn(`Skipping malformed published post: ${slug}`);
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function date(value: unknown) {
  const input = text(value);
  return input && Number.isFinite(Date.parse(input)) ? input : undefined;
}

function image(value: unknown): PostFrontmatter["image"] {
  if (!isRecord(value)) return undefined;
  const url = text(value.url);
  const alt = text(value.alt);
  if (!url || !alt || !/^(?:\/(?![/\\])|https?:\/\/)/i.test(url)) return undefined;
  return { url, alt };
}

export function validateFrontmatter(input: unknown, draft = false): PostFrontmatter {
  if (!isRecord(input)) throw new Error("Post frontmatter is required.");
  const title = text(input.title);
  const description = text(input.description) ?? "";
  const pubDate = date(input.pubDate);
  if (!title || (!draft && !description) || !pubDate) {
    throw new Error(draft ? "Add a title and valid publish date." : "Add a title, description, and valid publish date.");
  }
  const updatedDate = date(input.updatedDate);
  const author = text(input.author);
  const human = text(input.human);
  const tags = Array.isArray(input.tags) ? input.tags.map(text).filter((tag) => tag !== undefined) : [];
  const postImage = image(input.image);
  if (input.image && !postImage) throw new Error("Add both image alt text and a site-relative or HTTP(S) image URL.");
  return {
    title,
    description,
    pubDate,
    ...(updatedDate ? { updatedDate } : {}),
    ...(author ? { author } : {}),
    ...(isHumanRating(human) ? { human } : {}),
    ...(tags.length ? { tags } : {}),
    ...(postImage ? { image: postImage } : {}),
  };
}

export function parsePost(source: string, draft = false) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
  if (!match) throw new Error("Post frontmatter is required.");
  const input: unknown = parse(match[1], { maxAliasCount: 0 });
  return {
    frontmatter: validateFrontmatter(input, draft),
    markdown: source.slice(match[0].length).replace(/^\r?\n/, ""),
  };
}

export function serializePost(frontmatter: PostFrontmatter, markdown: string) {
  return `---\n${stringify(frontmatter)}---\n\n${markdown}${markdown.endsWith("\n") ? "" : "\n"}`;
}
