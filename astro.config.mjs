// @ts-check
import netlify from "@astrojs/netlify";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

const devEditorURL = process.env.EDITOR_ORIGIN ? new URL(process.env.EDITOR_ORIGIN) : undefined;

// https://astro.build/config
export default defineConfig({
  site: "https://jaypa.tel",
  adapter: netlify({
    devFeatures: { images: true, environmentVariables: false, edgeFunctions: false },
  }),
  integrations: [{
    name: "editor-auth",
    hooks: {
      "astro:config:setup": ({ command }) => {
        if (command === "build" && process.env.EDITOR_DEV_IDENTITY === "1") {
          throw new Error("Unset EDITOR_DEV_IDENTITY for a production build.");
        }
      },
    },
  }, sitemap({
    customSitemaps: ["https://jaypa.tel/sitemap-posts.xml"],
    filter: (page) => !/^\/editor(?:\/|$)/.test(new URL(page).pathname),
  })],
  security: {
    allowedDomains: devEditorURL?.protocol === "https:" ? [{
      protocol: "https",
      hostname: devEditorURL.hostname,
      ...(devEditorURL.port ? { port: devEditorURL.port } : {}),
    }] : [],
  },
  vite: {
    plugins: [tailwindcss()],
    server: {
      allowedHosts: devEditorURL ? [devEditorURL.hostname] : [],
    },
  },
});
