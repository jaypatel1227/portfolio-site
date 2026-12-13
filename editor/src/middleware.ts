import { defineMiddleware } from "astro:middleware";
import { editorOrigin } from "./access";

export const onRequest = defineMiddleware(async ({ request, url }, next) => {
  const response = request.method === "POST" && request.headers.get("Origin") !== editorOrigin(url)
    ? new Response("Forbidden", { status: 403 })
    : await next();
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
});
