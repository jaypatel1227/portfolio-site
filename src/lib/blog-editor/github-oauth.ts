import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const oauthCookie = "__Host-blog_oauth";
export const oauthCookieOptions = { path: "/", httpOnly: true, secure: true, sameSite: "lax" } as const;
export const oauthSeconds = 10 * 60;
type OAuth = { clientId: string; clientSecret: string; redirectUri: string };

export function startOAuth({ clientId, redirectUri }: OAuth) {
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const url = new URL("https://github.com/login/oauth/authorize");
  url.search = new URLSearchParams({
    client_id: clientId, redirect_uri: redirectUri, state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
  }).toString();
  return { url, attempt: `${state}.${verifier}` };
}

export function oauthVerifier(attempt: string | undefined, state: string | null) {
  const match = /^([A-Za-z0-9_-]{43})\.([A-Za-z0-9_-]{43})$/.exec(attempt ?? "");
  if (!match || !state || !/^[A-Za-z0-9_-]{43}$/.test(state)) return undefined;
  if (timingSafeEqual(Buffer.from(match[1]), Buffer.from(state))) return match[2];
}

export async function githubUserId(
  { clientId, clientSecret, redirectUri }: OAuth, code: string, verifier: string, send = fetch,
) {
  const tokenResponse = await send("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json" },
    body: new URLSearchParams({
      client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri,
      code, code_verifier: verifier,
    }),
  });
  if (!tokenResponse.ok) return undefined;
  const token: { access_token?: unknown } = await tokenResponse.json();
  if (typeof token?.access_token !== "string" || !token.access_token) return undefined;
  const userResponse = await send("https://api.github.com/user", {
    headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token.access_token}` },
  });
  if (!userResponse.ok) return undefined;
  const user: { id?: unknown } = await userResponse.json();
  return typeof user?.id === "number" && Number.isSafeInteger(user.id) && user.id > 0
    ? String(user.id) : undefined;
}
