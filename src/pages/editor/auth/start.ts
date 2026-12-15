import type { APIRoute } from "astro";
import { editorCredentials } from "../../../lib/blog-editor/access";
import { startOAuth, oauthCookie, oauthCookieOptions, oauthSeconds } from "../../../lib/blog-editor/github-oauth";

export const prerender = false;

export const GET: APIRoute = ({ url, cookies }) => {
  const oauth = editorCredentials(url)?.oauth;
  if (!oauth) return new Response(null, { status: 404 });
  const { url: destination, attempt } = startOAuth(oauth);
  cookies.set(oauthCookie, attempt, { ...oauthCookieOptions, maxAge: oauthSeconds });
  return new Response(null, { status: 303, headers: { Location: destination.href } });
};
