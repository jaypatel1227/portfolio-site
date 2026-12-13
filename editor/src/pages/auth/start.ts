import type { APIRoute } from "astro";
import { editorCredentials } from "../../access";
import { startOAuth, oauthCookie, oauthCookieOptions, oauthSeconds } from "../../github-oauth";

export const GET: APIRoute = ({ url, cookies }) => {
  const oauth = editorCredentials(url)?.oauth;
  if (!oauth) return new Response(null, { status: 404 });
  const { url: destination, attempt } = startOAuth(oauth);
  cookies.set(oauthCookie, attempt, { ...oauthCookieOptions, maxAge: oauthSeconds });
  return new Response(null, { status: 303, headers: { Location: destination.href } });
};
