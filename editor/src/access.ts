import type { AstroCookies } from "astro";
import { getSecret } from "astro:env/server";
import { createEditorSession, editorCookie, editorCookieOptions, editorSessionSeconds, hasEditorSession } from "./auth";

export function isLoopback(url: URL) {
  return ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
}

export function editorOrigin(url: URL) {
  const configured = getSecret("EDITOR_ORIGIN");
  if (!configured) {
    return import.meta.env.DEV && isLoopback(url)
      ? url.origin : undefined;
  }
  try {
    const origin = new URL(configured);
    if (origin.origin !== configured || (origin.protocol !== "https:" && !import.meta.env.DEV)) return undefined;
    return origin.origin;
  } catch {
    return undefined;
  }
}

export function allowsEditorPost(url: URL, origin: string | null) {
  return origin !== null && (origin === editorOrigin(url)
    || (import.meta.env.DEV && isLoopback(url) && origin === url.origin));
}

export function editorCredentials(url: URL) {
  const allowedId = getSecret("EDITOR_ALLOWED_GITHUB_ID");
  const secret = getSecret("EDITOR_SESSION_SECRET");
  const origin = editorOrigin(url);
  const dev = import.meta.env.DEV && process.env.NODE_ENV !== "production" && getSecret("EDITOR_DEV_IDENTITY") === "1";
  const clientId = getSecret("GITHUB_CLIENT_ID");
  const clientSecret = getSecret("GITHUB_CLIENT_SECRET");
  if (!allowedId || !/^[1-9]\d*$/.test(allowedId) || !secret || secret.length < 32 || !origin) return undefined;
  if (dev) return { allowedId, secret, origin, oauth: undefined };
  if (!clientId || !clientSecret) return undefined;
  return { allowedId, secret, origin, oauth: { clientId, clientSecret, redirectUri: origin + "/auth/callback" } };
}

export function isSignedIn(cookies: AstroCookies, credentials: ReturnType<typeof editorCredentials>) {
  return !!credentials && hasEditorSession(cookies.get(editorCookie)?.value, credentials.secret, credentials.allowedId);
}

export function finishSignIn(cookies: AstroCookies, credentials: NonNullable<ReturnType<typeof editorCredentials>>, id: string | undefined) {
  if (id !== credentials.allowedId) {
    cookies.delete(editorCookie, editorCookieOptions);
    return new Response(null, { status: 303, headers: { Location: "/?status=not-allowed" } });
  }
  cookies.set(editorCookie, createEditorSession(credentials.secret, credentials.allowedId), {
    ...editorCookieOptions, maxAge: editorSessionSeconds,
  });
  return new Response(
    '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/"><title>Sign-in complete</title><a href="/">Continue to the editor</a>',
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}
