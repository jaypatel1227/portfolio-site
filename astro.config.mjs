// @ts-check
import netlify from "@astrojs/netlify";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://jaypa.tel",
  adapter: netlify({
    devFeatures: { images: true, environmentVariables: false, edgeFunctions: false },
  }),
  integrations: [sitemap({ customSitemaps: ["https://jaypa.tel/sitemap-posts.xml"] })],
  vite: {
    plugins: [tailwindcss()],
    server: {
      allowedHosts: process.env.PUBLIC_SITE_URL ? [new URL(process.env.PUBLIC_SITE_URL).hostname] : [],
    },
  },
});
