import type { APIRoute } from "astro";
import { renderMarkdown } from "../../../src/data/blog-markdown";
import { isSignedIn } from "../access";

export const POST: APIRoute = async ({ cookies, request }) => {
  if (!isSignedIn(cookies)) return new Response(null, { status: 401 });
  const markdown = await request.text();
  if (markdown.length > 100_000) return new Response("Markdown is too long.", { status: 413 });
  return new Response(await renderMarkdown(markdown), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
};
