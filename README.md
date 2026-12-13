# jaypa.tel

Personal site. Astro + Tailwind.

```sh
vp install
vp run dev
vp run build
vp run preview
```

## Private blog editor

The editor is a second Astro app, not a route on the portfolio. Sign in there
to write with live Markdown preview, save a private draft, or publish. Saving
a draft of a live post leaves the live version unchanged. Unpublishing keeps a
draft; deleting removes both. Updates don't require a deploy and normally
appear on the public blog, feed, and sitemap within about 45 seconds.

### Try it without touching the live site

Run `bun install`, then set these in the root `.env` with local-only values:

- `BLOG_ADMIN_PASSWORD`: a password you can type to sign in.
- `BLOG_SESSION_SECRET`: a random secret (`openssl rand -hex 32`).
- `BLOG_LOCAL_BLOBS_TOKEN`: a different random secret (`openssl rand -hex 32`).

In separate terminals run `bun run dev:blobs`, `bun run dev --host 127.0.0.1`,
and `bun run dev:editor`. Open the [editor](http://localhost:4322) and the
[public blog](http://127.0.0.1:4321/blog) (use the address Astro prints if the
editor port is taken). Both use a shared local Blobs
emulator. **Import existing posts** copies all ten legacy posts without
overwriting edits. No Netlify credentials are needed for this preview.

### Deploy the editor separately

When ready to roll this out, connect this repo to a **second** Netlify site with
base directory `editor`, Node.js 24, and Bun available. The editor's
`netlify.toml` builds from the shared root lockfile and publishes `dist`.
Set these variables on the **editor site only**, scoped to **Functions** and
**Production** (not deploy previews):

- `BLOG_ADMIN_PASSWORD`: a long, unique password.
- `BLOG_SESSION_SECRET`: a separate random secret (`openssl rand -hex 32`).
- `PUBLIC_SITE_ID`: the portfolio site's Netlify project ID.
- `NETLIFY_AUTH_TOKEN`: a personal access token from an account authorized
  to write the portfolio site's Netlify Blobs. Keep it out of the repo.

The portfolio needs no editor credentials. Deploy the public SSR change
when ready, and use **Import existing posts** once from the editor. Existing
post URLs are unchanged, and the bundled originals serve as a fallback
until imported.
