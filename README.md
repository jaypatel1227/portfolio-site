# jaypa.tel

Personal site. Astro + Tailwind.

```sh
vp install
vp run dev
vp run build
vp run preview
```

## Writing posts

Set `BLOG_ADMIN_PASSWORD` (a long, unique password) and `BLOG_SESSION_SECRET`
(a separate random secret, e.g. `openssl rand -hex 32`) in Netlify's environment
variables with **Functions** scope. Set them for **Production** only unless a
deploy preview should also be able to edit the site's posts.

After deploying this change, open `/write` and sign in. The first sign-in
copies the existing posts to the site's `blog` Netlify Blobs store; their URLs
stay the same. Posts published, edited, or deleted in the editor don't need a
deploy. The public blog, feed, and post sitemap may take up to about 45 seconds
to reflect changes.

For local editing, put the same variable names with local-only values in
`.env`, run `bun run dev`, and open `/write` on localhost. Astro's Netlify
adapter emulates Blobs locally; local edits don't affect the live site.
