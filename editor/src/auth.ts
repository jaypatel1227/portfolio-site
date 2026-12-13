import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const editorCookie = "__Host-blog_editor";
export const editorCookieOptions = {
  path: "/",
  httpOnly: true,
  secure: true,
  sameSite: "strict",
} as const;
export const editorSessionSeconds = 60 * 60 * 8;

function hash(value: string) {
  return createHash("sha256").update(value).digest();
}

export function passwordMatches(input: string, password: string) {
  return timingSafeEqual(hash(input), hash(password));
}

function sign(expires: string, secret: string, password: string) {
  return createHmac("sha256", secret).update(expires).update(hash(password)).digest();
}

export function createEditorSession(secret: string, password: string, now = Date.now()) {
  const expires = String(Math.floor(now / 1000) + editorSessionSeconds);
  return `${expires}.${sign(expires, secret, password).toString("base64url")}`;
}

export function hasEditorSession(
  token: string | undefined,
  secret: string,
  password: string,
  now = Date.now(),
) {
  const match = /^(\d{1,12})\.([A-Za-z0-9_-]{43})$/.exec(token ?? "");
  if (!match || Number(match[1]) <= Math.floor(now / 1000)) return false;
  const signature = Buffer.from(match[2], "base64url");
  return timingSafeEqual(signature, sign(match[1], secret, password));
}
