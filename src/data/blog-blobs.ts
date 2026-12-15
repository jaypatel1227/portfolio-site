import { getStore } from "@netlify/blobs";

export const blogStoreName = "blog";
export const localBlobsPort = 4330;

export function localBlogStore(name: string) {
  const token = import.meta.env.DEV ? process.env.BLOG_LOCAL_BLOBS_TOKEN : undefined;
  if (!token) return undefined;
  const url = `http://localhost:${localBlobsPort}`;
  return getStore({
    name, consistency: "strong", siteID: "local-blog-preview", token,
    edgeURL: url, uncachedEdgeURL: url,
  });
}
