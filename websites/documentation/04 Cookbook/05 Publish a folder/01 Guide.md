# Put the site online

To [publish your site](/reference/glossary/#publishing), choose a web host that accepts HTML files.

You can already prepare the copy and check its contents without a host. Your originals stay in `my-site`.

## Prepare a copy

1. If you know the public address of your site, enter it under **Settings → Site settings → Site details**. Give the full address, such as `https://example.org`. [What does this address do?](/features/sitemap-and-server-settings/#public-address)
2. Press **Stop** to end the preview. Choose **Host → Prepare a copy…**.
3. Choose a location **outside** the site folder. webette builds a fresh copy there. You can do this directly, even if you haven’t pressed **Build**.
4. Open the copy. Look for `index.html` at the top level and `my-collection/my-entry/index.html` for the sample entry. Your source `.md` files, the `_model` folder and drafts stay on your computer.

> [!WARNING]
> [Unlisted pages](/features/draft-ignore-and-unlisted/#share-a-page-by-address) are public. Also check files that plugins add, such as `feed.xml`.

## Upload to a web host

In your host’s file manager, open the folder for your domain. If it already serves a site, keep a backup and prepare the new version separately.

Transfer the **contents** of the copy.

To serve `https://example.org/`, place `index.html` directly in the domain’s folder. The sample links start with `/` and assume the site has a domain or subdomain of its own.

To publish a change, make a fresh copy, replace the previous version and check that deleted pages are gone.

## Publish via SFTP

With [SFTP](/reference/glossary/#sftp), the console sends files straight to your web host.

This alternative requires a [server set up for webette](https://tangled.org/artwo.xyz/webette/blob/main/docs/hosting.md). Ask your administrator for the domain and the SSH alias that identifies the server on this computer.

1. Choose **Host → Publish via SFTP…** and fill in both fields.
2. Press **Check changes**. Review the domain, additions, changes and especially removals.
3. Press **Publish** to send that version. If you just fixed a file, cancel and check again to include it.

To undo the last transfer, choose **Host → Previous version…**, review the list and press **Restore**.

## Check the live site

Open the public address in a private window, follow a link to an entry and reload the page.

A made-up address should return a [404 error](/features/sitemap-and-server-settings/#test-a-404). Check that `/_model/site.json` and the addresses of your drafts are inaccessible.

Using a terminal? [Run a full build](/reference/command-line/#build-the-site) before uploading. Leave out `_model`, logs, settings and `nginx.conf`. Include `.htaccess` only after checking [the server settings](/features/sitemap-and-server-settings/#server-files).
