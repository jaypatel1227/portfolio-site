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

- `EDITOR_DEV_IDENTITY=1`: enable the local identity chooser; never set this on Netlify or for an editor build.
- `EDITOR_ALLOWED_GITHUB_ID=25274802`: Jay's numeric GitHub account ID.
- `EDITOR_SESSION_SECRET`: a random secret (`openssl rand -hex 32`).
- `BLOG_LOCAL_BLOBS_TOKEN`: a different random secret (`openssl rand -hex 32`).

In separate terminals run `bun run dev:blobs`, `bun run dev --host localhost`,
and `bun run dev:editor`. Open the [editor](http://localhost:4322) and the
[public blog](http://localhost:4321/blog) (use the address Astro prints if the
editor port is taken). Both use a shared local Blobs
emulator. **Import existing posts** copies all ten legacy posts without
overwriting edits. No Netlify credentials are needed for this preview.
Choose **Try as Jay** to edit or **Try as another identity** to verify access is denied.
Set `BLOG_LOCAL_BLOBS_DIR` to a fresh directory for a clean set of sample data.
Behind a preview proxy, set `EDITOR_ORIGIN` to the exact HTTPS editor origin
(scheme and host, no trailing slash). If you also have a browser-accessible
public preview origin, set `PUBLIC_SITE_URL` to it and start the public app
with `bun run dev --host 0.0.0.0`. Without a public preview URL, use
**Reader preview** in the editor; site links and images use the live portfolio
instead of the local-only public server.

### Deploy the editor separately

When ready to roll this out, connect this repo to a **second** Netlify site with
base directory `editor`, Node.js 24, and Bun available. The editor's
`netlify.toml` builds from the shared root lockfile and publishes `dist`; no
separate dependency install is needed. In GitHub developer settings, create an
OAuth App with the editor's homepage URL and the callback
`https://<editor-host>/auth/callback`.
Set these variables on the **editor site only**, scoped to **Functions** and
**Production** (not deploy previews):

- `EDITOR_ORIGIN`: the exact HTTPS origin of the private editor.
- `EDITOR_ALLOWED_GITHUB_ID=25274802`: permits only Jay's GitHub account (`jaypatel1227`).
- `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`: credentials for the OAuth App.
- `EDITOR_SESSION_SECRET`: a separate random secret (`openssl rand -hex 32`).
- `PUBLIC_SITE_ID`: the portfolio site's Netlify project ID.
- `NETLIFY_AUTH_TOKEN`: a personal access token from an account authorized
  to write the portfolio site's Netlify Blobs. Keep it out of the repo.

The portfolio needs no editor credentials. Deploy the public SSR change
when ready, and use **Import existing posts** once from the editor. Existing
post URLs are unchanged, and the bundled originals serve as a fallback
until imported.
