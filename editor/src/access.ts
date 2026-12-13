import { createHmac } from "node:crypto";
import { getStore } from "@netlify/blobs";
import type { AstroCookies } from "astro";
import { getSecret } from "astro:env/server";
import { localBlogStore } from "../../src/data/blog-blobs";
import { editorCookie, hasEditorSession } from "./auth";

const authStoreName = "blog-editor-auth";
const attemptLimit = 5;
export const lockoutSeconds = 15 * 60;

export function editorSecrets() {
  const password = getSecret("BLOG_ADMIN_PASSWORD");
  const secret = getSecret("BLOG_SESSION_SECRET");
  return password && secret ? { password, secret } : undefined;
}

export function isSignedIn(cookies: AstroCookies, credentials = editorSecrets()) {
  return !!credentials && hasEditorSession(cookies.get(editorCookie)?.value, credentials.secret, credentials.password);
}

export function loginAttemptKey(secret: string, address: string) {
  return createHmac("sha256", secret).update(address).digest("hex");
}

function attemptsStore() {
  return localBlogStore(authStoreName) ?? getStore({ name: authStoreName, consistency: "strong" });
}

export async function reserveLoginAttempt(key: string) {
  const store = attemptsStore();
  const now = Math.floor(Date.now() / 1000);
  for (let retry = 0; retry < 5; retry++) {
    const entry = await store.getWithMetadata(key, { type: "text" });
    const expires = Number(entry?.metadata.expires);
    const active = expires > now;
    const count = active ? Number(entry?.data) : 0;
    if (count >= attemptLimit) return expires - now;
    const result = await store.set(key, String(count + 1), {
      ...(entry?.etag ? { onlyIfMatch: entry.etag } : { onlyIfNew: true }),
      metadata: { expires: active ? expires : now + lockoutSeconds },
    });
    if (result.modified) return 0;
  }
  return 1;
}

export async function clearLoginAttempts(key: string) {
  await attemptsStore().delete(key);
}
