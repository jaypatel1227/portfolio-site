import { defineMiddleware } from "astro:middleware";
import { allowsEditorPost, editorCredentials } from "./lib/blog-editor/access";
import { editorPath } from "./lib/blog-editor/auth";

export const onRequest = defineMiddleware(async ({ request, url }, next) => {
  if (url.pathname !== editorPath && !url.pathname.startsWith(editorPath + "/")) return next();
  let response;
  if (!import.meta.env.DEV && !editorCredentials(url)) {
    response = new Response("The editor is unavailable until the owner login is configured.", { status: 503 });
  } else if (request.method === "POST" && !allowsEditorPost(url, request.headers.get("Origin"))) {
    response = new Response("Forbidden", { status: 403 });
  } else {
    response = await next();
  }
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
});
