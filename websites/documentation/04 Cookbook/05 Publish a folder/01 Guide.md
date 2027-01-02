# Publish the site

When you pressed **Build**, webette put the finished site in `_public` on your computer. To put the site online, send the contents of this folder to your web host.

You can [upload the files yourself](#upload-to-a-web-host). If your server is set up for webette, press [**Publish**](#publish-via-sftp) to send the same files from the console.

## Make a last edit

Suppose you want to change your contact address before you publish.

1. In `my-site`, open `My page/01 Text.md`. Replace `hello@example.org` with `contact@example.org` and save.
2. Press **Test**, then **Website**. You’ll see the new address on **My page**. The page in `_public` still has the old address.
3. Press **Stop**, then **Build**. Now `_public/my-page/index.html` has the new address too.

You can stop here if you haven’t chosen a web host yet. Everything so far has happened on your computer.

<details>
  <summary>What should I check before publishing my own site?</summary>
  <ul>
    <li>Enter the <a href="/features/sitemap-and-server-settings/#public-address">public address of your site</a> under <strong>Settings → Site settings → Site details</strong>, then build the site.</li>
    <li>Anyone with the address of an <a href="/features/draft-ignore-and-unlisted/#share-a-page-by-address">unlisted entry</a> can still read it. Use <code>draft.webt</code> to keep it as a draft.</li>
    <li>Everything in <code>_public</code> will be online. Check <a href="/features/images/#choose-a-size">location data in photos</a>, files your plugins add and, if sharing is on, <a href="/reference/site-settings/#search-and-filters">webette.json</a>.</li>
  </ul>
</details>

## Upload to a web host

For the **My site** cartridge, choose a static web host and a domain such as `example.org` or a subdomain such as `blog.example.org`.

1. Open your domain’s folder in your host’s file manager. If there’s already a site there, back it up before replacing it.
2. Press **Open folder** after the build in webette. If you’ve already closed the window, open `_public` inside `my-site`.
3. Select **everything inside `_public`** and upload your selection to the domain’s folder.

On your host, `index.html` should sit directly inside the domain’s folder, next to `assets`, `my-page` and `my-collection`. You can now [check the live site](#check-the-live-site).

## Publish via SFTP

The **Publish** button lets webette send your last build over [SFTP](/reference/glossary/#sftp). Ask the person who [set up your server for webette](https://tangled.org/artwo.xyz/webette/blob/main/docs/hosting.md) for the two settings you’ll need.

1. Choose **Publish → Publish via SFTP…**. Fill in **SSH alias** and **Domain**.
2. Press **Check changes**. Review the destination and the files webette will add, change or remove.
3. Press **Publish** to confirm the upload.

Made another edit in the meantime? Press **Cancel**, then **Build** and start again at step 1. Otherwise, your readers will see the text from the last build.

To undo the last transfer, choose **Publish → Previous version…**, review the changes and press **Restore**.

## Check the live site

Open your site’s address in a private browser window. You should see the welcome message you wrote in the first lesson.

Check the new address on **My page**. Return home and open **My collection**. It lists just one entry, **My entry**.

<details>
  <summary>Is an old page still online?</summary>
  <p>Uploading files by hand can leave old files on the server. For example, if you previously published <strong>My other entry</strong>, check that you’ve removed the <code>my-collection/my-other-entry</code> folder on your host. The <a href="/features/sitemap-and-server-settings/#test-a-404">page address should return a 404 error</a>.</p>
</details>

When **My other entry** is ready, remove `draft.webt` from its folder, build the site again and publish it.
