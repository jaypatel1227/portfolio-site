import { it } from "node:test";
import assert from "node:assert/strict";
import { groupPostsByYear } from "./posts.ts";

void it("groups linked posts by UTC year and sorts newest first", () => {
  const post = (pubDate, url) => ({
    frontmatter: { pubDate, title: "post", description: "description" },
    url,
  });
  const years = groupPostsByYear([
    post("2025-01-01", "/posts/1"),
    post("2025-12-31T23:30:00-01:00", "/posts/3"),
    post(new Date("2025-07-01"), "/posts/2"),
    post("2027-01-01", undefined),
  ]);

  assert.deepEqual(
    [...years].map(([year, posts]) => [year, posts.map(({ url }) => url)]),
    [
      [2026, ["/posts/3"]],
      [2025, ["/posts/2", "/posts/1"]],
    ],
  );
});

void it("breaks same-day ties by descending numeric post URL", () => {
  const posts = [8, 7, 10].map((id) => ({
    frontmatter: { pubDate: "2026-12-05", title: "post", description: "description" },
    url: `/posts/${id}`,
  }));
  const urls = groupPostsByYear(posts).get(2026)?.map(({ url }) => url);
  assert.deepEqual(urls, ["/posts/10", "/posts/8", "/posts/7"]);
});
