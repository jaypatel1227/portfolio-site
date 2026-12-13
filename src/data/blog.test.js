import assert from "node:assert/strict";
import { it } from "node:test";
import { createEditorSession, editorSessionSeconds, hasEditorSession, passwordMatches } from "../../editor/src/auth.ts";
import { parsePost, renderMarkdown, serializePost } from "./blog-markdown.ts";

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

void it("rejects expired and tampered editor sessions, including after password rotation", () => {
  const now = 1_800_000_000_000;
  const secret = "local-test-secret";
  const password = "local-test-password";
  const token = createEditorSession(secret, password, now);
  assert.equal(passwordMatches(password, password), true);
  assert.equal(passwordMatches("different", password), false);
  assert.equal(hasEditorSession(token, secret, password, now), true);
  assert.equal(hasEditorSession(token, secret, "different", now), false);
  assert.equal(hasEditorSession(token, "different", password, now), false);
  assert.equal(hasEditorSession(token.replace(/^\d/, "2"), secret, password, now), false);
  assert.equal(hasEditorSession(token, secret, password, now + editorSessionSeconds * 1000), false);
});
