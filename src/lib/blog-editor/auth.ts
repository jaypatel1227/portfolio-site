import { createHmac, timingSafeEqual } from "node:crypto";

export const editorCookie = "__Host-blog_editor";
export const editorPath = "/editor";
export const editorCallbackPath = editorPath + "/auth/callback";
export const editorCookieOptions = {
  path: "/",
  httpOnly: true,
  secure: true,
  sameSite: "strict",
} as const;
export const editorSessionSeconds = 60 * 60 * 2;

function sign(expires: string, secret: string, githubId: string) {
  return createHmac("sha256", secret).update(`github:${githubId}:${expires}`).digest();
}

export function createEditorSession(secret: string, githubId: string, now = Date.now()) {
  const expires = String(Math.floor(now / 1000) + editorSessionSeconds);
  return `${expires}.${sign(expires, secret, githubId).toString("base64url")}`;
}

export function hasEditorSession(
  token: string | undefined,
  secret: string,
  githubId: string,
  now = Date.now(),
) {
  const match = /^(\d{1,12})\.([A-Za-z0-9_-]{43})$/.exec(token ?? "");
  if (!match || Number(match[1]) <= Math.floor(now / 1000)) return false;
  const signature = Buffer.from(match[2], "base64url");
  return timingSafeEqual(signature, sign(match[1], secret, githubId));
}
