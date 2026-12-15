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

In separate terminals run `bun run dev:blobs` and `bun run dev --host localhost`.
Open the [editor](http://localhost:4321/editor) and the
[public blog](http://localhost:4321/blog). Both use the same local Blobs
emulator. **Import existing posts** copies the ten bundled posts without
overwriting edits. No Netlify credentials are needed for this preview.
Choose **Try as Jay** to edit or **Try as another identity** to verify access is denied.
Set `BLOG_LOCAL_BLOBS_DIR` to a fresh directory for a clean set of sample data.
For a local HTTPS preview proxy, forward port `4321`, set `EDITOR_ORIGIN`
to the proxy's origin (scheme and host, no path or trailing slash), and run
`bun run dev --host 0.0.0.0`. The editor and reader use the same preview host.

### Enable owner sign-in on Netlify

Use the **existing jaypa.tel Netlify site** and repository. Keep the base
directory at the repository root, build command `bun run build`, publish
directory `dist`, and Node.js 24 (from `.node-version`). The editor runs in
the same deploy and uses the site's own Netlify Blobs store; it needs no
separate site, dependency install, site ID, or Netlify personal access token.

In [GitHub developer settings](https://github.com/settings/developers), create
an OAuth App with homepage URL `https://jaypa.tel/editor` and authorization
callback URL `https://jaypa.tel/editor/auth/callback`.
On the existing Netlify site, add these variables scoped to **Functions** and
the **Production** deploy context only:

- `EDITOR_ALLOWED_GITHUB_ID=25274802`: permits only Jay's GitHub account (`jaypatel1227`).
- `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`: credentials for the OAuth App.
- `EDITOR_SESSION_SECRET`: a separate random secret (`openssl rand -hex 32`).

Keep the secrets out of the repository. Do not set `EDITOR_DEV_IDENTITY`
or `EDITOR_ORIGIN` on Netlify. The editor returns an unavailable response
without the owner configuration; the public blog remains accessible. Once
the revision and its function variables are live, sign in at
`https://jaypa.tel/editor` and optionally run **Import existing posts**.
Existing post URLs and content work before import: the reader falls back to
the bundled version of each post without a stored revision. Publishing and
editing posts do not require another deploy.
