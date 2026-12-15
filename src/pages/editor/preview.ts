import type { APIRoute } from "astro";
import { renderMarkdown } from "../../data/blog-markdown";
import { editorCredentials, isSignedIn } from "../../lib/blog-editor/access";

export const prerender = false;

export const POST: APIRoute = async ({ cookies, request, url }) => {
  if (!isSignedIn(cookies, editorCredentials(url))) return new Response(null, { status: 401 });
  const markdown = await request.text();
  if (markdown.length > 100_000) return new Response("Markdown is too long.", { status: 413 });
  return new Response(await renderMarkdown(markdown), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
};
