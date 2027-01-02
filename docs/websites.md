# Publishing the project websites

The home page, catalogue and manual are ordinary webette folders.
Publish an approved commit on `main` whenever a site changes. Each host
can be updated or restored independently. Record the commit and the host
so the next person knows what visitors see.

After editing a starter or plugin, run `bun run package:hub`. This builds
the downloads and two demos from their reviewed source folders. The
catalogue serves [Mica](../starters/portfolio) at `/assets/portfolio/`
and [The Night Line](../starters/game) at `/assets/game/`. Building the
catalogue itself needs only its static assets.

Keep `site.publicModel` enabled on the three websites. The manual uses
`webette.json` for both languages, the hub uses it to filter the catalogue
and the home site links to it as an example. The embedded Portfolio
demo has its own file at `/assets/portfolio/webette.json`. Its project
addresses are relative to the demo's site root.

Run `bun run package:showcase` next. The home site includes two pictures
from Mica, a copy of the console's cartridge artwork, three starter labels
and Artwo's four MIDI parts with their synthesizer. Commit the updated
assets so each site works on its own, even outside the repository. The
music module loads only when a visitor enters the Konami code.

After changing the manual’s [course files](../websites/documentation/_plugins/languages/README.md#update-an-example),
run `bun run package:manual`. The four exercise ZIPs contain the files
copied from the English and French lessons, with and without the plugin.
The same command prepares `LICENSE.txt` and `NOTICE.txt` for readers who
follow the cartridge lesson and build their own ZIP.
Commit the refreshed downloads. Test them with
`bun test scripts/documentation.test.ts`.

## Choose the source

1. Merge the reviewed change into `dev` on Tangled. Check the commits
   between `main` and the revision you want to publish. Prepare a clean
   change first if the range contains work that should stay on `dev`.
2. Advance `main` to the approved commit with a fast-forward and mirror
   that commit on GitHub. Keep tags, package versions, the application
   changelog and the Nightly feed untouched.
3. Check the `main` pipeline on Tangled. It builds the three sites and
   checks the links, examples and downloads. Uploading is a separate
   action. A pull request never writes to the server.

## Publish from the console

Open `https://tangled.org/artwo.xyz/webette` with
[Folder → Open from Git…](../websites/documentation/04%20Cookbook/06%20Open%20from%20Git/01%20Guide.md).
Leave **Branch** empty for `main`. With an existing checkout, check the
branch and revision under **Folder → Git repository**. If it tracks
`dev`, keep it for development and open a separate copy on `main`.

Under **websites**, choose the site folder from the table. Use **Test →
Website** for a final check, then **Stop → Build → Publish → Publish via SFTP…**.
Use the publication alias configured on this computer and the matching
domain. Review the changes, confirm, then verify the public pages.
Use **Folder → Git repository → Choose another site** to change folders.
Keep the same revision for related transfers.

| Site folder | Domain | Check after upload |
| --- | --- | --- |
| `hub.webette.org` | `hub.webette.org` | Play The Night Line, browse Mica and download a cartridge |
| `documentation` | `doc.webette.org` | Open a lesson, search for `transformEntry` and download the sample |
| `webette.org` | `webette.org` | Open `/`, `/fr/` and switch languages on `/features/` |

For the first upload, prepare the destinations with the
[SFTP setup](hosting.md). For later uploads, publish only the changed
sites. Use **Publish → Previous version…** to restore a previous upload.
The server keeps a copy for rollback at each transfer.

## Check the files and keep a backup

From a clean checkout of that revision, run the following commands.

```sh
bun install --frozen-lockfile
bun run package:sites
```

The second command checks the site links, builds and tries the starters,
compares hub and manual downloads with their sources, checks the manual’s
outlines, translated headings and search results, and writes three ZIPs
in `dist/sites/`. It makes no network requests to the hosts.
The project sites start without a local model. Their sitemaps omit
the packaging time so a second run from the same sources can reproduce
the archives. You can compare the ZIP checksums before staging them.

The ZIP for each domain is named after it, for example `doc.webette.org.zip`.
For a manual deployment, extract the ZIP outside the live directory.
Its `index.html` goes at the top level, with `assets/` beside it. Keep
the previous directory for rollback. Never copy the whole checkout,
the original ZIP or the enclosing `_public/` directory to the document root.
When using a local build, upload the contents of `_public/`.

## Check the public site

Serve the directory as a static website. Use `index.html` for directory
requests and `/404.html` with HTTP status 404 for missing pages. Disable
directory listing. Each host needs working DNS and a certificate. No Bun
process runs on the host.

Read the home page and `/sitemap.xml` over HTTPS. Request a missing
page and `/_model/site.json` and check that both return 404. Follow
the checks in the table for each host. Check that `www.webette.org`
redirects to `webette.org` with the original path and query.

If a check fails, restore the previous upload using the same method
that published it. A manual deployment can switch a directory link
atomically. In the console, **Publish** manages that link for you.

## Serving with Caddy

[webette.caddy](../websites/webette.caddy) is an optional Caddy 2 fragment.
It assumes a directory per hostname below `/srv/webette`. Each `current`
is a relative link to one complete version, and only its `site/` directory
is public. For example, the server reads `/srv/webette/webette.org/current/site/index.html`.

When using Docker Compose, add the following two mounts to the existing
Caddy service. Keep its original configuration, certificate storage and
ports. The left side of each mount is a path on the host. The server
administrator owns the configuration file, separately from the account
that uploads sites.

```yaml
volumes:
  - /srv/webette/sites:/srv/webette:ro
  - /etc/webette/webette.caddy:/etc/caddy/webette.caddy:ro
```

Add `import /etc/caddy/webette.caddy` outside the existing site blocks
in the main Caddyfile. Only include hostnames with a prepared first
version and working DNS. Validate the combined configuration with
`caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile` in the
same environment. Changing mounts requires recreating the Caddy service.
Plan that initial change with the operator and test the existing sites
afterwards. Later uploads only change a link **inside** the parent mount.

See [Caddy's static file server](https://caddyserver.com/docs/caddyfile/directives/file_server),
[custom errors](https://caddyserver.com/docs/caddyfile/directives/handle_errors),
[automatic HTTPS](https://caddyserver.com/docs/automatic-https) and
[Docker bind mounts](https://docs.docker.com/engine/storage/bind-mounts/).

The example asks caches to revalidate files when visitors return.
`no-transform` keeps a proxy from rewriting content. For example,
[Cloudflare's email protection](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/)
can mistake an image variant such as `photo@small.webp` for an email address.
