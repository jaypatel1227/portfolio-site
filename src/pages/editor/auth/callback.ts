import type { APIRoute } from "astro";
import { editorCredentials, finishSignIn } from "../../../lib/blog-editor/access";
import { githubUserId, oauthCookie, oauthCookieOptions, oauthVerifier } from "../../../lib/blog-editor/github-oauth";

export const prerender = false;

export const GET: APIRoute = async ({ url, cookies }) => {
  const credentials = editorCredentials(url);
  if (!credentials?.oauth) return new Response(null, { status: 404 });
  const verifier = oauthVerifier(cookies.get(oauthCookie)?.value, url.searchParams.get("state"));
  cookies.delete(oauthCookie, oauthCookieOptions);
  const code = url.searchParams.get("code");
  if (!verifier || !code) return new Response("Sign-in expired or canceled. Go back and try again.", { status: 400 });
  let id;
  try {
    id = await githubUserId(credentials.oauth, code, verifier);
  } catch {
    return new Response("Could not reach GitHub. Go back and try again.", { status: 502 });
  }
  if (!id) return new Response("GitHub sign-in failed. Go back and try again.", { status: 401 });
  return finishSignIn(cookies, credentials, id);
};
