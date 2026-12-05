import { it } from "node:test";
import assert from "node:assert/strict";
import { filterArchivePosts, groupPostsByYear, isHumanRating } from "./posts.ts";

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

void it("limits recent posts after sorting across years", () => {
  const posts = [
    { frontmatter: { pubDate: "2025-12-31", title: "older", description: "" }, url: "/posts/1" },
    { frontmatter: { pubDate: "2026-01-01", title: "newer", description: "" }, url: "/posts/2" },
  ];
  assert.deepEqual([...groupPostsByYear(posts, 1).keys()], [2026]);
});

const entries = [
  [1, "high", "A voxel demo", "Looking at models", ["ai"]],
  [5, undefined, "Site update", "A small note", ["web"]],
  [3, "low", "Model tests", "A voxel demo", ["ai"]],
  [2, "medium", "Another demo", "A deeper look", ["ai", "web"]],
  [4, "medium", "Notes", "Testing a voxel model", ["web"]],
].map(([id, human, title, description, tags]) => {
  const pubDate = `2026-12-0${String(id)}`;
  return {
    frontmatter: { title, description, tags, human, pubDate },
    url: `/posts/${String(id)}`,
    date: new Date(pubDate),
  };
});
const urls = (posts) => posts.map(({ url }) => url);

void it("sorts by human rating first and newest within a tier, with unlabeled posts last", () => {
  assert.deepEqual(urls(filterArchivePosts(entries, { sort: "human" })), [
    "/posts/1", "/posts/4", "/posts/2", "/posts/3", "/posts/5",
  ]);
});

void it("combines human rating, tag, and case-insensitive search across title, description and tags", () => {
  assert.deepEqual(urls(filterArchivePosts(entries, {
    sort: "newest", human: "medium", tag: "web", search: "  VOXEL web ",
  })), ["/posts/4"]);
  assert.deepEqual(urls(filterArchivePosts(entries, { sort: "newest", search: "demo ai" })), [
    "/posts/3", "/posts/2", "/posts/1",
  ]);
  assert.deepEqual(filterArchivePosts(entries, { sort: "human", human: "high", tag: "web" }), []);
});

void it("accepts only the three named human ratings from archive controls", () => {
  assert.deepEqual(["low", "medium", "high", "all", "High", null].map(isHumanRating), [
    true, true, true, false, false, false,
  ]);
});
