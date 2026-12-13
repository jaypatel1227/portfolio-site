import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { parse, stringify } from "yaml";
import { isHumanRating } from "./posts";
import type { PostFrontmatter } from "./site";

const markdownPipeline = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeSanitize, {
    ...defaultSchema,
    attributes: {
      ...defaultSchema.attributes,
      img: [...(defaultSchema.attributes?.img ?? []), ["className", "post-art-float"], ["loading", "lazy"]],
    },
  })
  .use(rehypeStringify);

export async function renderMarkdown(markdown: string) {
  return String(await markdownPipeline.process(markdown));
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

export function validateFrontmatter(input: unknown): PostFrontmatter {
  if (!isRecord(input)) throw new Error("Post frontmatter is required.");
  const title = text(input.title);
  const description = text(input.description);
  const pubDate = date(input.pubDate);
  if (!title || !description || !pubDate) throw new Error("Add a title, description, and valid publish date.");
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

export function parsePost(source: string) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
  if (!match) throw new Error("Post frontmatter is required.");
  const input: unknown = parse(match[1], { maxAliasCount: 0 });
  return {
    frontmatter: validateFrontmatter(input),
    markdown: source.slice(match[0].length).replace(/^\r?\n/, ""),
  };
}

export function serializePost(frontmatter: PostFrontmatter, markdown: string) {
  return `---\n${stringify(frontmatter)}---\n\n${markdown}${markdown.endsWith("\n") ? "" : "\n"}`;
}
