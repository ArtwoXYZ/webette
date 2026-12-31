# Put the site online

**Build** creates the pages on your computer. **Host** prepares the version you can send to a web host, the service that makes the pages available on the web.

You can prepare a copy before choosing a host. To [publish your site](/reference/glossary/#publishing), choose a host that lets you upload an HTML site.

## Prepare a copy

1. If you know the public address of your site, enter it under **Settings → Site settings → Site details**. Give the full address, such as `https://example.org`. [What does this address do?](/features/sitemap-and-server-settings/#public-address)
2. Press **Stop** to end the preview. Choose **Host → Prepare a copy…**.
3. Choose a location **outside** the site folder. webette builds a fresh copy there. You can do this directly, even if you haven’t pressed **Build**.

Open the copy. Look for `index.html`. It contains the home page you edited in the first lesson.

<figure class="example">
  <div class="files"><b>Your originals</b><span class="folder">index</span><span class="folder">My collection</span><span class="folder">My page</span></div>
  <div class="files"><b>In the copy</b><span>index.html</span><span class="folder">my-collection</span><span class="folder">my-page</span></div>
  <figcaption>The text from your blocks is now part of the HTML pages. Drafts and working files stay on your computer.</figcaption>
</figure>

There are two ways to get the site online. If your host provides a file manager, upload this copy. If you have a server set up for webette, you can [publish via SFTP](#publish-via-sftp) directly from the app.

> [!WARNING]
> [Unlisted pages](/features/draft-ignore-and-unlisted/#share-a-page-by-address) are public. Also check files that plugins add, such as `feed.xml`.

## Upload to a web host

In your host’s file manager, open the folder for your domain. If it already serves a site, keep a backup and prepare the new version separately.

Transfer the **contents** of the copy.

To serve `https://example.org/`, place `index.html` directly in the domain’s folder. The sample links start with `/` and assume the site has a domain or subdomain of its own.

To publish a change, make a fresh copy, replace the previous version and check that deleted pages are gone.

## Publish via SFTP

With [SFTP](/reference/glossary/#sftp), the app sends files straight to your web host.

This alternative requires a [server set up for webette](https://tangled.org/artwo.xyz/webette/blob/main/docs/hosting.md). Ask your administrator for the domain and the SSH alias that identifies the server on this computer.

1. Choose **Host → Publish via SFTP…** and fill in both fields.
2. Press **Check changes**. Review the domain, additions, changes and especially removals.
3. Press **Publish** to send that version. If you just fixed a file, cancel and check again to include it.

To undo the last transfer, choose **Host → Previous version…**, review the list and press **Restore**.

## Check the live site

Open the public address in a private window, follow a link to an entry and reload the page.

A made-up address should return a [404 error](/features/sitemap-and-server-settings/#test-a-404). Check that `/_model/site.json` and the addresses of your drafts are inaccessible.

For your next edit, go back to your originals in **my-site**. The copy you sent to the host stays online until you publish again.
