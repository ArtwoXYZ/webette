# Publish the site

In the exercise, **My collection** contains two entries. The second still has a `draft.webt` file. You’ll check that only the first entry goes to your web host.

Publishing your own site? Use one of your public entries and, if you have one, a draft for the same check.

**Build** creates the pages on your computer. **Host** prepares the version you can send to a web host, the service that makes the pages available on the web.

You can prepare a copy before choosing a host. To [publish your site](/reference/glossary/#publishing), choose a host that lets you upload an HTML site.

## Prepare a copy

1. If the preview is running, press **Stop**. If you have a public address, enter it under **Settings → Site settings → Site details**. [What does this address do?](/features/sitemap-and-server-settings/#public-address)
2. Choose **Host → Prepare a copy…**. The app builds a fresh copy from your originals, even if you haven’t pressed **Build**.
3. Choose a folder outside `my-site`. The app creates a new folder inside it, with a name starting with `my-site-web-` and ending with the date and time. Existing files in the folder you chose stay in place.

Open the copy. Look for `index.html`. It contains the home page you edited in the first lesson.

<figure class="example assembly delivery">
  <label><input type="checkbox"> Compare the copy with the Test preview</label>
  <div class="files listed"><b>Your originals</b><span class="folder">index</span><span class="folder">_templates</span><span class="folder">My page</span><span class="folder">My collection</span><span class="folder inside">01 My entry</span><span class="folder inside">02 My other entry</span></div>
  <div class="files extra"><b>_public after Test</b><span>index.html</span><span class="folder">assets</span><span class="folder private">_model</span><span class="folder">my-page</span><span class="folder">my-collection</span><span class="folder inside">my-entry</span><span class="folder inside private">my-other-entry</span></div>
  <div class="files"><b class="new">Copy to upload</b><span>index.html</span><span class="folder">assets</span><span class="folder">my-page</span><span class="folder">my-collection</span><span class="folder inside">my-entry</span></div>
  <figcaption aria-live="polite"><span class="listed">These are some of the site files. Your theme’s style sheet is now in assets. Upload everything in the copy.</span><span class="extra">After Test, _public can contain your working data in _model and the draft page in my-other-entry. Both stay out of the copy you upload.</span></figcaption>
</figure>

**Before you upload anything**, open `my-collection` in this copy. Look for `index.html` and the `my-entry` folder. If you also see `my-other-entry`, [check the draft](/concept/build-and-test/#check-the-generated-files) in your originals and prepare a fresh copy.

There are two ways to get the site online. If your host provides a file manager, upload this copy. If you have a server set up for webette, you can [publish via SFTP](#publish-via-sftp) directly from the app.

> [!WARNING]
> [Unlisted pages](/features/draft-ignore-and-unlisted/#share-a-page-by-address) are public. Check files your plugins add, such as `feed.xml`. People can read anything in those files even when no page displays it.

If you’re publishing photos, [check the originals for location data](/features/images/#choose-a-size) before uploading.

## Upload to a web host

In your host’s file manager, open the folder for your domain. If it already serves a site, keep a backup and prepare the new version separately.

Transfer the **contents** of the copy.

Place `index.html` directly in the domain’s folder. The sample links start with `/`. On `example.org/blog/`, the link `/my-collection/` would still open `example.org/my-collection/`. To use this theme as it stands, publish at the root of a domain or a subdomain such as `blog.example.org`.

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

In the exercise, `/my-collection/my-entry/` should show your text. On the same domain, try `/my-collection/my-other-entry/` and `/_model/site.json`. Both should return a [404 error](/features/sitemap-and-server-settings/#test-a-404).

If the old entry still opens, check what’s left on the host. Adding `draft.webt` on your computer leaves any previously uploaded page online.

For your next edit, go back to your originals in **my-site**. The copy you sent to the host stays online until you publish again.
