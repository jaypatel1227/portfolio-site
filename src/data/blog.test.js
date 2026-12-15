import assert from "node:assert/strict";
import { it } from "node:test";
import { createEditorSession, editorCallbackPath, editorSessionSeconds, hasEditorSession } from "../lib/blog-editor/auth.ts";
import { githubUserId, oauthVerifier, startOAuth } from "../lib/blog-editor/github-oauth.ts";
import { parsePost, parsePublishedPost, renderMarkdown, serializePost } from "./blog-markdown.ts";
import { filterArchivePosts, uniqueArchiveTags } from "./posts.ts";
import { postCanonical } from "./site.ts";
import { initialVersion, readRevision, writeRevision } from "./blog-revision.ts";

void it("round-trips Markdown and post metadata", () => {
  const frontmatter = {
    title: "A title", description: "Some details", pubDate: "2026-03-24",
    updatedDate: "2026-03-25", author: "Jay Patel", human: "medium", tags: ["art", "ai"],
    image: { url: "/posts/example.png", alt: "An example" },
  };
  const markdown = "    indented code block\n\nThis is **markdown**.";
  assert.deepEqual(parsePost(serializePost(frontmatter, markdown)), { frontmatter, markdown: markdown + "\n" });
  assert.throws(() => parsePost("---\ntitle: Missing fields\n---\n"));
});

void it("renders Markdown and existing image styling without active HTML", async () => {
  const html = await renderMarkdown(
    "**hello**\n\n<img class=\"post-art-float\" src=\"/posts/example.png\" width=\"1152\" loading=\"lazy\" onload=\"alert(1)\">\n\n<a href=\"javascript:alert(1)\">link</a><script>alert(1)</script>",
  );
  assert.match(html, /<strong>hello<\/strong>/);
  assert.match(html, /<img class="post-art-float" src="\/posts\/example\.png" width="1152" loading="lazy">/);
  assert.match(html, /<a>link<\/a>/);
  assert.doesNotMatch(html, /onload|javascript:|<script/i);
});

void it("rejects expired and tampered editor sessions, including after changing the allowed identity", () => {
  const now = 1_800_000_000_000;
  const secret = "local-test-secret";
  const id = "25274802";
  const token = createEditorSession(secret, id, now);
  assert.equal(hasEditorSession(token, secret, id, now), true);
  assert.equal(hasEditorSession(token, secret, "1", now), false);
  assert.equal(hasEditorSession(token, "different", id, now), false);
  assert.equal(hasEditorSession(token.replace(/^\d/, "2"), secret, id, now), false);
  assert.equal(hasEditorSession(token, secret, id, now + editorSessionSeconds * 1000), false);
});

void it("uses a verified OAuth state and PKCE to read the authenticated numeric GitHub ID", async () => {
  const oauth = { clientId: "test", clientSecret: "test", redirectUri: "https://jaypa.tel" + editorCallbackPath };
  const { url, attempt } = startOAuth(oauth);
  assert.equal(url.searchParams.get("code_challenge_method"), "S256");
  assert.equal(url.searchParams.get("redirect_uri"), "https://jaypa.tel/editor/auth/callback");
  const verifier = oauthVerifier(attempt, url.searchParams.get("state"));
  assert.ok(verifier);
  assert.equal(oauthVerifier(attempt, "X".repeat(43)), undefined);
  const id = await githubUserId(oauth, "test-code", verifier, async (endpoint, config) => {
    if (endpoint === "https://github.com/login/oauth/access_token") {
      assert.equal(config.body.get("code_verifier"), verifier);
      return Response.json({ access_token: "test-token" });
    }
    assert.equal(endpoint, "https://api.github.com/user");
    assert.equal(config.headers.Authorization, "Bearer test-token");
    return Response.json({ id: 25274802, login: "renamed" });
  });
  assert.equal(id, "25274802");
});

void it("allows a draft without a description but requires one on a public post", () => {
  const source = serializePost({ title: "Draft", description: "", pubDate: "2026-03-24" }, "Markdown");
  assert.equal(parsePost(source, true).frontmatter.description, "");
  assert.throws(() => parsePost(source), /description/);
});

void it("keeps footnote links aligned with sanitized IDs and contains long blocks", async () => {
  const html = await renderMarkdown("Text[^note]\n\n[^note]: A note\n\n```sh\nBUILD_MODE=LOCAL\n```\n\n| A |\n| - |\n| B |\n");
  assert.match(html, /href="#user-content-fn-note"/);
  assert.match(html, /id="user-content-fn-note"/);
  assert.match(html, /href="#user-content-fnref-note"/);
  assert.match(html, /id="user-content-fnref-note"/);
  assert.match(html, /class="sr-only"/);
  assert.match(html, /<pre tabindex="0">.*BUILD_MODE=LOCAL/);
  assert.match(html, /class="table-scroll"[^>]+><table>/);
});

void it("uses atomic writes to reject competing and stale revisions without changing the live copy", async () => {
  let blob = null;
  const store = {
    getWithMetadata: async () => blob,
    set: async (_key, data, condition) => {
      if (blob ? condition.onlyIfMatch !== blob.etag : condition.onlyIfNew !== true) return { modified: false };
      blob = { data, etag: String(Number(blob?.etag ?? 0) + 1), metadata: {} };
      return { modified: true };
    },
  };
  const save = (version, action) => writeRevision(store, "slug", "Live", version, action);
  const results = await Promise.all([
    save(initialVersion, { kind: "draft", source: "One" }),
    save(initialVersion, { kind: "draft", source: "Two" }),
  ]);
  assert.deepEqual(results, [true, false]);
  const revision = readRevision(blob.data, null);
  assert.equal(revision.live, "Live");
  assert.equal(revision.draft, "One");
  assert.equal(await save(initialVersion, { kind: "publish", source: "Stale" }), false);
  assert.equal(await save(revision.version, { kind: "discard" }), true);
  const discarded = readRevision(blob.data, null);
  assert.equal(discarded.live, "Live");
  assert.equal(discarded.draft, null);
  assert.equal(await save(revision.version, { kind: "discard" }), false);
});

void it("skips malformed published frontmatter and gives headings unique stable links", async () => {
  const messages = [];
  const warn = console.warn;
  try {
    console.warn = (message) => messages.push(message);
    assert.equal(parsePublishedPost("broken", "---\ntitle: Incomplete\n---\n"), null);
    assert.deepEqual(messages, ["Skipping malformed published post: broken"]);
  } finally {
    console.warn = warn;
  }
  const html = await renderMarkdown("## A heading\n\n## A heading\n");
  assert.match(html, /id="post-section-a-heading".*href="#post-section-a-heading"/);
  assert.match(html, /id="post-section-a-heading-2".*href="#post-section-a-heading-2"/);
});

void it("uses the same post canonical for trailing slash variants and folds archive tag case", () => {
  assert.equal(postCanonical("/posts/10/"), postCanonical("/posts/10"));
  assert.deepEqual(uniqueArchiveTags(["AI", "ai"]), ["AI"]);
  const post = {
    frontmatter: { title: "Test", description: "Description", tags: ["AI"], pubDate: "2026-01-01" },
    date: new Date("2026-01-01"), url: "/posts/test",
  };
  assert.deepEqual(filterArchivePosts([post], { sort: "newest", tag: "ai" }), [post]);
});

void it("keeps all ten original RSS permalinks and uses Astro's smart punctuation for prose", async () => {
  for (const slug of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]) {
    assert.equal(postCanonical(`/posts/${slug}`), `https://jaypa.tel/posts/${slug}/`);
  }
  assert.match(await renderMarkdown(`"It's here..." and \`"NO..."\`.`), /“It’s here…” and <code>"NO\.\.\."<\/code>/);
});
