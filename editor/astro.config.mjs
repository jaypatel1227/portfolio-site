// @ts-check
import { fileURLToPath } from "node:url";
import netlify from "@astrojs/netlify";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

const editorOrigin = process.env.EDITOR_ORIGIN ? new URL(process.env.EDITOR_ORIGIN) : undefined;

export default defineConfig({
  output: "server",
  security: {
    checkOrigin: false,
    allowedDomains: editorOrigin?.protocol === "https:" ? [{
      protocol: "https",
      hostname: editorOrigin.hostname,
      ...(editorOrigin.port ? { port: editorOrigin.port } : {}),
    }] : [],
  },
  integrations: [{
    name: "editor-auth",
    hooks: {
      "astro:config:setup": ({ command }) => {
        if (command === "build" && process.env.EDITOR_DEV_IDENTITY === "1") {
          throw new Error("Unset EDITOR_DEV_IDENTITY for a production build.");
        }
      },
    },
  }],
  adapter: netlify({
    devFeatures: { images: false, environmentVariables: false, edgeFunctions: false },
  }),
  vite: {
    plugins: [tailwindcss()],
    resolve: { alias: { "/Jay.woff": fileURLToPath(new URL("../public/Jay.woff", import.meta.url)) } },
    server: {
      allowedHosts: editorOrigin ? [editorOrigin.hostname] : [],
      fs: { allow: [fileURLToPath(new URL("..", import.meta.url))] },
    },
  },
});
