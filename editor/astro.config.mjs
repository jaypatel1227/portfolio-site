// @ts-check
import { fileURLToPath } from "node:url";
import netlify from "@astrojs/netlify";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  output: "server",
  adapter: netlify({
    devFeatures: { images: false, environmentVariables: false, edgeFunctions: false },
  }),
  vite: {
    plugins: [tailwindcss()],
    resolve: { alias: { "/Jay.woff": fileURLToPath(new URL("../public/Jay.woff", import.meta.url)) } },
    server: { fs: { allow: [fileURLToPath(new URL("..", import.meta.url))] } },
  },
});
