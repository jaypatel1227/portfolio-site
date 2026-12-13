import { fileURLToPath } from "node:url";
import { BlobsServer } from "@netlify/blobs/server";
import { localBlobsPort } from "../src/data/blog-blobs";

const token = process.env.BLOG_LOCAL_BLOBS_TOKEN;
if (!token || token.length < 32) throw new Error("Set BLOG_LOCAL_BLOBS_TOKEN to a random local secret of at least 32 characters.");
const server = new BlobsServer({
  directory: process.env.BLOG_LOCAL_BLOBS_DIR ?? fileURLToPath(new URL("../.netlify/blog-preview/", import.meta.url)),
  port: localBlobsPort,
  token,
});
const { address } = await server.start();
console.log(`Local blog Blobs: ${address}`);
